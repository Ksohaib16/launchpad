import { ConflictException, Injectable } from '@nestjs/common';
import {
  validationError,
  type ValidationIssue,
} from '../common/validation-error.js';
import {
  registrationCount,
  type EventWithTickets,
} from '../events/event-state.js';
import type { TicketCategory } from '../generated/prisma/client.js';
import { EventsService, eventInclude } from '../events/events.service.js';
import { registrationWindowIssues } from '../events/registration-window.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { TicketsDto } from './tickets.schemas.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  // Saves the whole list at once: updates the ticket types that have an id,
  // adds the new ones and deletes the ones left out.
  async save(userId: string, eventId: string, dto: TicketsDto) {
    const event = await this.events.findDraft(userId, eventId);
    const issues = [
      ...registrationWindowIssues(event, dto),
      ...this.seatIssues(event, dto),
    ];
    if (issues.length > 0) {
      throw validationError(issues);
    }
    const removed = this.removedTickets(event.tickets, dto);

    const { tickets, ...settings } = dto;
    const saved = await this.prisma.$transaction(async (tx) => {
      await tx.ticketCategory.deleteMany({ where: { id: { in: removed } } });
      for (const [position, { id, ...ticket }] of tickets.entries()) {
        const data = { ...ticket, position };
        if (id) {
          await tx.ticketCategory.update({ where: { id }, data });
        } else {
          await tx.ticketCategory.create({ data: { ...data, eventId } });
        }
      }
      return tx.event.update({
        where: { id: eventId },
        data: settings,
        include: eventInclude,
      });
    });
    return this.events.toResponse(saved);
  }

  // Seats people already took can't be given away.
  private seatIssues(event: EventWithTickets, dto: TicketsDto) {
    const issues: ValidationIssue[] = [];
    for (const [i, { id, seats }] of dto.tickets.entries()) {
      if (!id) {
        continue;
      }
      const saved = event.tickets.find((ticket) => ticket.id === id);
      if (!saved) {
        issues.push({
          path: `tickets.${i}.name`,
          message: 'Ticket type not found',
        });
      } else if (seats < saved.taken) {
        issues.push({
          path: `tickets.${i}.seats`,
          message: `${saved.taken} are taken`,
        });
      }
    }

    const registrations = registrationCount(event);
    if (dto.capacity !== null && dto.capacity < registrations) {
      issues.push({ path: 'capacity', message: `${registrations} are taken` });
    }
    return issues;
  }

  // The ids of saved ticket types missing from the new list. A type someone
  // already registered for stays.
  private removedTickets(saved: TicketCategory[], dto: TicketsDto) {
    const kept = new Set(dto.tickets.map(({ id }) => id));
    const removed = saved.filter(({ id }) => !kept.has(id));
    const inUse = removed.find(({ taken }) => taken > 0);
    if (inUse) {
      throw new ConflictException(
        `${inUse.name} already has registrations, so it can't be removed`,
      );
    }
    return removed.map(({ id }) => id);
  }
}
