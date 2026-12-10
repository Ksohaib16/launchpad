import { randomInt } from 'node:crypto';
import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { validationError } from '../common/validation-error.js';
import type { FormField } from '../events/events.schemas.js';
import { EventsService } from '../events/events.service.js';
import type { TicketCategory } from '../generated/prisma/client.js';
import {
  EmailService,
  type RegistrationEmailDetails,
} from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { checkAnswers, type RegisterDto } from './registrations.schemas.js';

type PublishedEvent = Awaited<ReturnType<EventsService['findPublished']>>;

// Letters and digits that can't be mixed up when read out (no 0/O or 1/I).
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// A short registration ID people can quote, like "K7QM-29XD".
function registrationCode() {
  const part = () =>
    Array.from(
      { length: 4 },
      () => CODE_CHARS[randomInt(CODE_CHARS.length)],
    ).join('');
  return `${part()}-${part()}`;
}

@Injectable()
export class RegistrationsService {
  private readonly logger = new Logger(RegistrationsService.name);
  private readonly appUrl: string;
  private readonly dateFormat: Intl.DateTimeFormat;

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
    private readonly email: EmailService,
    config: ConfigService,
  ) {
    this.appUrl = config.getOrThrow<string>('APP_URL');
    this.dateFormat = new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
      timeZone: config.getOrThrow<string>('TIME_ZONE'),
    });
  }

  async register(organization: string, slug: string, dto: RegisterDto) {
    const event = await this.events.findPublished(organization, slug);
    this.assertOpen(event);
    // The questions were checked when the organizer saved the form.
    const questions = event.formFields as FormField[];
    const answers = checkAnswers(questions, dto.answers);

    const confirmed = await this.prisma.$transaction(async (tx) => {
      // Registrations for one event go one at a time, so two people can't
      // both take the last seat.
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${event.id}::uuid FOR UPDATE`;
      const tickets = await tx.ticketCategory.findMany({
        where: { eventId: event.id },
      });
      const ticket = this.assertSeatLeft(event, tickets, dto.ticketId);
      const existing = await tx.registration.findUnique({
        where: { eventId_email: { eventId: event.id, email: dto.email } },
      });
      if (existing) {
        throw validationError([
          { path: 'email', message: 'This email is already registered' },
        ]);
      }

      await tx.ticketCategory.update({
        where: { id: dto.ticketId },
        data: { taken: { increment: 1 } },
      });
      const registration = await tx.registration.create({
        data: {
          code: registrationCode(),
          eventId: event.id,
          ticketId: dto.ticketId,
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          answers,
          questions,
        },
      });
      return {
        code: registration.code,
        name: registration.name,
        email: registration.email,
        ticket: ticket.name,
      };
    });

    await this.sendConfirmation(confirmed.email, {
      ...confirmed,
      eventName: event.name,
      when: this.dateFormat.format(event.startsAt),
      place: event.location,
      eventUrl: `${this.appUrl}/event/${organization}/${event.slug}`,
    });
    return confirmed;
  }

  // The same reasons the register page shows, checked again here.
  private assertOpen(event: PublishedEvent) {
    const now = new Date();
    const opens = event.registrationOpensAt;
    const closes = event.registrationClosesAt ?? event.startsAt;
    if (event.registrationClosed || now >= closes) {
      throw new ConflictException('Registration is closed');
    }
    if (opens && now < opens) {
      throw new ConflictException("Registration hasn't opened yet");
    }
  }

  // The ticket must belong to the event and have a seat left, and the event
  // must be under its capacity.
  private assertSeatLeft(
    event: PublishedEvent,
    tickets: TicketCategory[],
    ticketId: string,
  ) {
    const ticket = tickets.find(({ id }) => id === ticketId);
    if (!ticket) {
      throw validationError([{ path: 'ticketId', message: 'Pick a ticket' }]);
    }
    const taken = tickets.reduce((sum, { taken }) => sum + taken, 0);
    const eventFull = event.capacity !== null && taken >= event.capacity;
    if (eventFull) {
      throw new ConflictException('This event is full');
    }
    if (ticket.taken >= ticket.seats) {
      throw new ConflictException(`${ticket.name} is sold out`);
    }
    return ticket;
  }

  // The registration is saved either way; a failed email is logged.
  private async sendConfirmation(
    to: string,
    details: RegistrationEmailDetails,
  ) {
    try {
      await this.email.sendRegistrationConfirmation(to, details);
    } catch (error) {
      this.logger.error(`Confirmation email for ${details.code} failed`, error);
    }
  }
}
