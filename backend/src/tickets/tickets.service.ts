import { ConflictException, Injectable } from '@nestjs/common';
import {
  validationError,
  type ValidationIssue,
} from '../common/validation-error.js';
import type { Event, TicketCategory } from '../generated/prisma/client.js';
import { EventsService, withTickets } from '../events/events.service.js';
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
      ...this.windowIssues(event, dto),
      ...this.seatIssues(event.tickets, dto),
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
        await (id
          ? tx.ticketCategory.update({ where: { id }, data })
          : tx.ticketCategory.create({ data: { ...data, eventId } }));
      }
      return tx.event.update({
        where: { id: eventId },
        data: settings,
        include: withTickets,
      });
    });
    return this.events.toResponse(saved);
  }

  // Registration has to open before it closes, and close by the time the
  // event ends. With no closing time it closes when the event starts.
  private windowIssues(event: Event, dto: TicketsDto): ValidationIssue[] {
    const opens = dto.registrationOpensAt;
    const closes = dto.registrationClosesAt ?? event.startsAt;
    const issues: ValidationIssue[] = [];
    if (closes > event.endsAt) {
      issues.push({
        path: 'registrationClosesAt',
        message: 'Registration must close by the time the event ends',
      });
    }
    if (opens && opens >= closes) {
      issues.push({
        path: 'registrationOpensAt',
        message: 'Registration must open before it closes',
      });
    }
    return issues;
  }

  // Seats people already took can't be given away.
  private seatIssues(saved: TicketCategory[], dto: TicketsDto) {
    const taken = new Map(saved.map((ticket) => [ticket.id, ticket.taken]));
    const issues: ValidationIssue[] = dto.tickets.flatMap(
      ({ id, seats }, i) => {
        if (id && !taken.has(id)) {
          return [
            { path: `tickets.${i}.name`, message: 'Ticket type not found' },
          ];
        }
        const takenSeats = id ? (taken.get(id) ?? 0) : 0;
        return seats < takenSeats
          ? [{ path: `tickets.${i}.seats`, message: `${takenSeats} are taken` }]
          : [];
      },
    );

    const totalTaken = saved.reduce((total, ticket) => total + ticket.taken, 0);
    if (dto.capacity !== null && dto.capacity < totalTaken) {
      issues.push({ path: 'capacity', message: `${totalTaken} are taken` });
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
