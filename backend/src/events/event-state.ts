import type { Event, TicketCategory } from '../generated/prisma/client.js';
import { EventStatus } from '../generated/prisma/enums.js';

// Event rules in one place. Sent in the response and used by the server checks.

export type EventWithTickets = Event & { tickets: TicketCategory[] };

export type ClosedReason = 'cancelled' | 'closed' | 'not_open_yet' | 'sold_out';

const LOCKED: Record<EventStatus, string | null> = {
  DRAFT: null,
  PUBLISHED: 'Unpublish the event to edit it',
  CANCELLED: "This event was cancelled, so it can't be changed",
};

export const lockedReason = (status: EventStatus) => LOCKED[status];

// Cancelled pages stay up to show it's cancelled.
export const PUBLIC_STATUSES = [EventStatus.PUBLISHED, EventStatus.CANCELLED];

// One seat taken = one registration.
export const registrationCount = (event: EventWithTickets) =>
  event.tickets.reduce((sum, { taken }) => sum + taken, 0);

// Null = no capacity set.
function capacityLeft(event: EventWithTickets) {
  return event.capacity === null
    ? null
    : Math.max(0, event.capacity - registrationCount(event));
}

const ticketLeft = (ticket: TicketCategory) =>
  Math.max(0, ticket.seats - ticket.taken);

export function ticketSeatsLeft(
  event: EventWithTickets,
  ticket: TicketCategory,
) {
  const left = ticketLeft(ticket);
  return Math.min(left, capacityLeft(event) ?? left);
}

export function eventSeatsLeft(event: EventWithTickets) {
  const left = event.tickets.reduce((sum, t) => sum + ticketLeft(t), 0);
  return Math.min(left, capacityLeft(event) ?? left);
}

// No closing time = closes when the event starts.
export function closedReason(
  event: EventWithTickets,
  now = new Date(),
): ClosedReason | null {
  const opens = event.registrationOpensAt;
  const closes = event.registrationClosesAt ?? event.startsAt;
  if (event.status === EventStatus.CANCELLED) {
    return 'cancelled';
  }
  if (event.registrationClosed || now >= closes) {
    return 'closed';
  }
  if (event.tickets.length === 0 || (opens && now < opens)) {
    return 'not_open_yet';
  }
  return eventSeatsLeft(event) === 0 ? 'sold_out' : null;
}

export function publishBlocker(event: EventWithTickets) {
  if (!event.currentPageId) {
    return 'Save a landing page before publishing';
  }
  if (event.tickets.length === 0) {
    return 'Add a ticket type before publishing';
  }
  return null;
}

// With registrations, cancel instead, so people keep their record.
export function deleteBlocker(event: EventWithTickets) {
  return registrationCount(event) > 0
    ? "This event has registrations, so it can't be deleted. Cancel it instead."
    : null;
}
