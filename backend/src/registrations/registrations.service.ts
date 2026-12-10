import { randomInt } from 'node:crypto';
import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { validationError } from '../common/validation-error.js';
import type { FormField } from '../events/events.schemas.js';
import { EventsService } from '../events/events.service.js';
import {
  closedReason,
  ticketSeatsLeft,
  type ClosedReason,
  type EventWithTickets,
} from '../events/event-state.js';
import {
  EmailService,
  type RegistrationEmailDetails,
} from '../mail/email.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { checkAnswers, type RegisterDto } from './registrations.schemas.js';

const CLOSED_MESSAGES: Record<ClosedReason, string> = {
  cancelled: 'This event was cancelled',
  closed: 'Registration is closed',
  not_open_yet: "Registration isn't open yet",
  sold_out: 'This event is sold out',
};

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

  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
    private readonly email: EmailService,
    config: ConfigService,
  ) {
    this.appUrl = config.getOrThrow<string>('APP_URL');
  }

  async register(organization: string, slug: string, dto: RegisterDto) {
    const event = await this.events.findPublished(organization, slug);
    // The questions were checked when the organizer saved the form.
    const questions = event.formFields as FormField[];
    const answers = checkAnswers(questions, dto.answers);

    const confirmed = await this.prisma.$transaction(async (tx) => {
      // One registration at a time per event, with fresh data, so the last
      // seat can't go twice and nobody gets in after closing.
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${event.id}::uuid FOR UPDATE`;
      const current = await tx.event.findUniqueOrThrow({
        where: { id: event.id },
        include: { tickets: true },
      });
      const ticket = this.assertCanRegister(current, dto.ticketId);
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
      startsAt: event.startsAt,
      place: event.location,
      eventUrl: `${this.appUrl}${event.publicPath}`,
    });
    return confirmed;
  }

  // Same rules the page shows, checked again.
  private assertCanRegister(event: EventWithTickets, ticketId: string) {
    const reason = closedReason(event);
    if (reason) {
      throw new ConflictException(CLOSED_MESSAGES[reason]);
    }
    const ticket = event.tickets.find(({ id }) => id === ticketId);
    if (!ticket) {
      throw validationError([{ path: 'ticketId', message: 'Pick a ticket' }]);
    }
    if (ticketSeatsLeft(event, ticket) === 0) {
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
