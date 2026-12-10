import { format } from "date-fns";
import type { TicketOption } from "@/components/registration/ticket-field";
import type { TicketsInput } from "@/schemas/ticket.schema";
import type { ClosedReason, OrgEvent, TicketType } from "@/types/event";

// How people get a ticket. Only free for now; adding { value: "PAID", ... }
// here (and a price) is all the dropdown and labels need.
export const TICKET_TYPES = [{ value: "FREE", label: "Free" }] as const;

export const ticketTypeLabel = (type: TicketType) =>
  TICKET_TYPES.find(({ value }) => value === type)?.label ?? type;

// A datetime-local input works in "2027-03-20T17:00"; the API in ISO.
const LOCAL = "yyyy-MM-dd'T'HH:mm";
const toLocal = (iso: string | null) => (iso ? format(iso, LOCAL) : "");
const toIsoOrNull = (local: string) =>
  local ? new Date(local).toISOString() : null;

export function newTicket(name = "New ticket"): TicketsInput["tickets"][0] {
  return { name, description: "", type: "FREE", seats: "50" };
}

export function toTicketsInput(event: OrgEvent): TicketsInput {
  return {
    tickets:
      event.tickets.length > 0
        ? event.tickets.map(({ id, name, description, type, seats }) => ({
            id,
            name,
            description,
            type,
            seats: String(seats),
          }))
        : [newTicket("General")],
    capacity: event.capacity === null ? "" : String(event.capacity),
    registrationOpensAt: toLocal(event.registrationOpensAt),
    registrationClosesAt: toLocal(event.registrationClosesAt),
  };
}

export function toTicketsPayload(input: TicketsInput) {
  return {
    tickets: input.tickets.map((ticket) => ({
      ...ticket,
      seats: Number(ticket.seats),
    })),
    capacity: input.capacity === "" ? null : Number(input.capacity),
    registrationOpensAt: toIsoOrNull(input.registrationOpensAt),
    registrationClosesAt: toIsoOrNull(input.registrationClosesAt),
  };
}
export type TicketsPayload = ReturnType<typeof toTicketsPayload>;

export function ticketOptions(event: OrgEvent): TicketOption[] {
  return event.tickets.map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    description: ticket.description,
    type: ticketTypeLabel(ticket.type),
    left: ticket.seatsLeft,
  }));
}

const CLOSED_MESSAGES: Record<ClosedReason, string> = {
  cancelled: "This event was cancelled.",
  closed: "Registration is closed.",
  not_open_yet: "Registration isn't open yet.",
  sold_out: "This event is sold out.",
};

// Opening date in the visitor's time zone.
export function closedMessage({ closedReason, registrationOpensAt }: OrgEvent) {
  if (closedReason === "not_open_yet" && registrationOpensAt) {
    return `Registration opens on ${format(registrationOpensAt, "EEEE, d MMMM 'at' h:mm a")}.`;
  }
  return closedReason && CLOSED_MESSAGES[closedReason];
}
