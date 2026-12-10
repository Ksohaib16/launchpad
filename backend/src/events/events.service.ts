import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';
import { validationError } from '../common/validation-error.js';
import type { Event } from '../generated/prisma/client.js';
import { EventStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { EventImage, EventResponse } from './event.types.js';
import type { EventDto, EventFormDto } from './events.schemas.js';

const MAX_GALLERY_IMAGES = 5;

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly disk: StorageDisk,
  ) {}

  async create(userId: string, data: EventDto) {
    this.assertFutureStart(data.startsAt);
    const event = await this.prisma.event.create({
      data: { ...data, userId },
    });
    return this.toResponse(event);
  }

  async findAll(userId: string) {
    const events = await this.prisma.event.findMany({
      where: { userId },
      orderBy: { startsAt: 'desc' },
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
    const event = await this.prisma.event.update({ where: { id }, data });
    return this.toResponse(event);
  }

  async updateForm(userId: string, id: string, { fields }: EventFormDto) {
    await this.findDraft(userId, id);
    const event = await this.prisma.event.update({
      where: { id },
      data: { formFields: fields },
    });
    return this.toResponse(event);
  }

  async updateStatus(userId: string, id: string, status: EventStatus) {
    const existing = await this.findOwned(userId, id);
    if (status === EventStatus.PUBLISHED && !existing.currentPageId) {
      throw new BadRequestException('Save a landing page before publishing');
    }
    const event = await this.prisma.event.update({
      where: { id },
      data: { status },
    });
    return this.toResponse(event);
  }

  async remove(userId: string, id: string) {
    const event = await this.findOwned(userId, id);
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
    const event = await this.prisma.event.findFirst({ where: { id, userId } });
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return event;
  }

  // A published event is locked: it must be unpublished before any edit.
  private async findDraft(userId: string, id: string) {
    const event = await this.findOwned(userId, id);
    if (event.status === EventStatus.PUBLISHED) {
      throw new ConflictException('Unpublish the event to edit it');
    }
    return event;
  }

  private async deleteFiles(...keys: (string | null)[]) {
    for (const key of keys) {
      if (key) {
        await this.disk.delete(key);
      }
    }
  }

  private toResponse({
    bannerKey,
    logoKey,
    galleryKeys,
    ...event
  }: Event): EventResponse {
    return {
      ...event,
      bannerUrl: bannerKey ? this.disk.url(bannerKey) : null,
      logoUrl: logoKey ? this.disk.url(logoKey) : null,
      gallery: galleryKeys.map((key) => ({ key, url: this.disk.url(key) })),
    };
  }
}
