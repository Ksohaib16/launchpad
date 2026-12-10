import type { EVENT_CATEGORIES, EVENT_MODES } from "@/lib/events";
import type { TICKET_TYPES } from "@/lib/tickets";
import type { FormField } from "@/types/form";
import type { LandingPage } from "@/types/landing";

export type EventCategory = (typeof EVENT_CATEGORIES)[number]["value"];

export type EventMode = (typeof EVENT_MODES)[number]["value"];

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

export type TicketType = (typeof TICKET_TYPES)[number]["value"];

export interface TicketCategory {
  id: string;
  name: string;
  description: string;
  type: TicketType;
  seats: number;
  taken: number;
  // Counts the event's capacity too.
  seatsLeft: number;
}

export type ClosedReason = "cancelled" | "closed" | "not_open_yet" | "sold_out";

export interface OrgEvent {
  id: string;
  name: string;
  description: string;
  category: EventCategory;
  mode: EventMode;
  location: string;
  startsAt: string;
  endsAt: string;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl: string | null;
  logoUrl: string | null;
  gallery: { key: string; url: string }[];
  currentPageId: string | null;
  formFields: FormField[];
  tickets: TicketCategory[];
  // Null means no limit beyond each ticket type's seats.
  capacity: number | null;
  // Null opens registration when the event is published, and closes it when
  // the event starts.
  registrationOpensAt: string | null;
  registrationClosesAt: string | null;
  status: EventStatus;
  slug: string;
  registrationClosed: boolean;
  createdAt: string;
  updatedAt: string;
  // The rest is worked out by the server.
  // Like "/event/<organization>/<event>".
  publicPath: string;
  ended: boolean;
  registrationCount: number;
  seatsLeft: number;
  // Null = open.
  closedReason: ClosedReason | null;
  closedMessage: string | null;
  // Null = can publish.
  publishBlocker: string | null;
  // Null = can edit.
  lockedReason: string | null;
  // Null = can delete.
  deleteBlocker: string | null;
}

// What the event form sends.
export type EventPayload = Pick<
  OrgEvent,
  | "name"
  | "description"
  | "category"
  | "mode"
  | "location"
  | "startsAt"
  | "endsAt"
  | "organizerName"
  | "contactEmail"
  | "contactPhone"
>;

export type PublicEvent = OrgEvent & { page: LandingPage };
