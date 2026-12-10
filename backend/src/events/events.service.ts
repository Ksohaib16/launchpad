import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';
import { uniqueSlug } from '../common/slug.js';
import { validationError } from '../common/validation-error.js';
import type { Event } from '../generated/prisma/client.js';
import { EventStatus } from '../generated/prisma/enums.js';
import { EmailService } from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  closedReason,
  deleteBlocker,
  eventSeatsLeft,
  PUBLIC_STATUSES,
  type EventWithTickets,
  lockedReason,
  publishBlocker,
  registrationCount,
  ticketSeatsLeft,
} from './event-state.js';
import type { EventImage, EventResponse } from './event.types.js';
import type { EventDto, EventFormDto } from './events.schemas.js';
import { registrationWindowIssues } from './registration-window.js';

const MAX_GALLERY_IMAGES = 5;

// Tickets in order, plus the org slug for the public link.
export const withTickets = {
  tickets: { orderBy: { position: 'asc' } },
  user: { select: { slug: true } },
} as const;
type EventWithOrg = EventWithTickets & { user: { slug: string } };

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly disk: StorageDisk,
    private readonly email: EmailService,
  ) {}

  async create(userId: string, data: EventDto) {
    this.assertFutureStart(data.startsAt);
    // Unique within the organization, so two can use the same event name.
    const slug = await uniqueSlug(data.name, async (candidate) =>
      Boolean(
        await this.prisma.event.findUnique({
          where: { userId_slug: { userId, slug: candidate } },
        }),
      ),
    );
    const event = await this.prisma.event.create({
      data: { ...data, userId, slug },
      include: withTickets,
    });
    return this.toResponse(event);
  }

  async findAll(userId: string) {
    const events = await this.prisma.event.findMany({
      where: { userId },
      orderBy: { startsAt: 'desc' },
      include: withTickets,
    });
    return events.map((event) => this.toResponse(event));
  }

  async findOne(userId: string, id: string) {
    return this.toResponse(await this.findOwned(userId, id));
  }

  async update(userId: string, id: string, data: EventDto) {
    const existing = await this.findDraft(userId, id);
    if (data.startsAt.getTime() !== existing.startsAt.getTime()) {
      this.assertFutureStart(data.startsAt);
    }
    // Registration dates are set in Tickets, and must still fit the new times.
    if (registrationWindowIssues(data, existing).length > 0) {
      throw validationError([
        {
          path: 'startsAt',
          message:
            'Your registration dates fall outside these times. Move them in Tickets first.',
        },
      ]);
    }
    const event = await this.prisma.event.update({
      where: { id },
      data,
      include: withTickets,
    });
    return this.toResponse(event);
  }

  async updateForm(userId: string, id: string, { fields }: EventFormDto) {
    await this.findDraft(userId, id);
    const event = await this.prisma.event.update({
      where: { id },
      data: { formFields: fields },
      include: withTickets,
    });
    return this.toResponse(event);
  }

  async updateStatus(userId: string, id: string, status: EventStatus) {
    const existing = await this.findActive(userId, id);
    const blocker = publishBlocker(existing);
    if (status === EventStatus.PUBLISHED && blocker) {
      throw new BadRequestException(blocker);
    }
    const event = await this.prisma.event.update({
      where: { id },
      data: { status },
      include: withTickets,
    });
    return this.toResponse(event);
  }

  // Registrations can be stopped and started again while the event is live.
  async setRegistrationClosed(userId: string, id: string, closed: boolean) {
    await this.findActive(userId, id);
    const event = await this.prisma.event.update({
      where: { id },
      data: { registrationClosed: closed },
      include: withTickets,
    });
    return this.toResponse(event);
  }

  // Final. Emails everyone registered.
  async cancel(userId: string, id: string) {
    await this.findActive(userId, id);
    const event = await this.prisma.event.update({
      where: { id },
      data: { status: EventStatus.CANCELLED },
      include: withTickets,
    });
    await this.emailCancellation(event);
    return this.toResponse(event);
  }

  // The public page's data: a published event with its live page. Anyone
  // can see it, so the owner's id is left out.
  async findPublished(organization: string, slug: string) {
    const event = await this.prisma.event.findFirst({
      where: {
        slug,
        status: { in: PUBLIC_STATUSES },
        user: { slug: organization },
      },
      include: { ...withTickets, currentPage: true },
    });
    if (!event?.currentPage) {
      throw new NotFoundException('Event not found');
    }
    const { currentPage, ...rest } = event;
    const { userId: _, ...details } = this.toResponse(rest);
    return { ...details, page: currentPage.content };
  }

  async remove(userId: string, id: string) {
    const event = await this.findOwned(userId, id);
    const blocker = deleteBlocker(event);
    if (blocker) {
      throw new ConflictException(blocker);
    }
    await this.prisma.event.delete({ where: { id } });
    await this.deleteFiles(
      event.bannerKey,
      event.logoKey,
      ...event.galleryKeys,
    );
  }

  async replaceImage(
    userId: string,
    id: string,
    image: EventImage,
    key: string,
  ) {
    const event = await this.findDraft(userId, id).catch(async (error) => {
      await this.disk.delete(key);
      throw error;
    });
    const updated = await this.prisma.event.update({
      where: { id },
      data: { [image]: key },
      include: withTickets,
    });
    await this.deleteFiles(event[image]);
    return this.toResponse(updated);
  }

  async addGalleryImage(userId: string, id: string, key: string) {
    const event = await this.findDraft(userId, id).catch(async (error) => {
      await this.disk.delete(key);
      throw error;
    });
    if (event.galleryKeys.length >= MAX_GALLERY_IMAGES) {
      await this.disk.delete(key);
      throw new BadRequestException(
        `An event can have up to ${MAX_GALLERY_IMAGES} photos`,
      );
    }
    const updated = await this.prisma.event.update({
      where: { id },
      data: { galleryKeys: { push: key } },
      include: withTickets,
    });
    return this.toResponse(updated);
  }

  async removeGalleryImage(userId: string, id: string, key: string) {
    const event = await this.findDraft(userId, id);
    if (!event.galleryKeys.includes(key)) {
      throw new NotFoundException('Photo not found');
    }
    const updated = await this.prisma.event.update({
      where: { id },
      data: {
        galleryKeys: event.galleryKeys.filter(
          (galleryKey) => galleryKey !== key,
        ),
      },
      include: withTickets,
    });
    await this.disk.delete(key);
    return this.toResponse(updated);
  }

  private assertFutureStart(startsAt: Date) {
    if (startsAt <= new Date()) {
      throw validationError([
        { path: 'startsAt', message: 'The event must start in the future' },
      ]);
    }
  }

  private async findOwned(userId: string, id: string) {
    const event = await this.prisma.event.findFirst({
      where: { id, userId },
      include: withTickets,
    });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  // Only drafts can be edited.
  async findDraft(userId: string, id: string) {
    const event = await this.findOwned(userId, id);
    const locked = lockedReason(event.status);
    if (locked) {
      throw new ConflictException(locked);
    }
    return event;
  }

  private async findActive(userId: string, id: string) {
    const event = await this.findOwned(userId, id);
    if (event.status === EventStatus.CANCELLED) {
      throw new ConflictException(lockedReason(EventStatus.CANCELLED));
    }
    return event;
  }

  // A failed email is only logged.
  private async emailCancellation(event: Event) {
    const registrations = await this.prisma.registration.findMany({
      where: { eventId: event.id },
      select: { name: true, email: true, code: true },
    });
    const results = await Promise.allSettled(
      registrations.map((registration) =>
        this.email.sendEventCancelled(registration.email, {
          name: registration.name,
          code: registration.code,
          eventName: event.name,
          startsAt: event.startsAt,
          organizerName: event.organizerName,
          contactEmail: event.contactEmail,
        }),
      ),
    );
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        this.logger.error(
          `Cancellation email for ${registrations[index].code} failed`,
          result.reason,
        );
      }
    });
  }

  private async deleteFiles(...keys: (string | null)[]) {
    for (const key of keys) {
      if (key) {
        await this.disk.delete(key);
      }
    }
  }

  // Adds image links and the event-state.ts results for the page.
  toResponse(event: EventWithOrg): EventResponse {
    const { bannerKey, logoKey, galleryKeys, user, ...details } = event;
    return {
      ...details,
      tickets: event.tickets.map((ticket) => ({
        ...ticket,
        seatsLeft: ticketSeatsLeft(event, ticket),
      })),
      bannerUrl: bannerKey ? this.disk.url(bannerKey) : null,
      logoUrl: logoKey ? this.disk.url(logoKey) : null,
      gallery: galleryKeys.map((key) => ({ key, url: this.disk.url(key) })),
      publicPath: `/event/${user.slug}/${event.slug}`,
      registrations: registrationCount(event),
      seatsLeft: eventSeatsLeft(event),
      closedReason: closedReason(event),
      publishBlocker: publishBlocker(event),
      deleteBlocker: deleteBlocker(event),
      lockedReason: lockedReason(event.status),
    };
  }
}
