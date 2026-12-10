import type { Event, TicketCategory } from '../generated/prisma/client.js';
import type { ClosedReason } from './event-state.js';

export type EventImage = 'bannerKey' | 'logoKey';

export type EventResponse = Omit<Event, EventImage | 'galleryKeys'> & {
  bannerUrl: string | null;
  logoUrl: string | null;
  gallery: { key: string; url: string }[];
  tickets: (TicketCategory & { seatsLeft: number })[];
  publicPath: string;
  ended: boolean;
  registrationCount: number;
  seatsLeft: number;
  // Null = open.
  closedReason: ClosedReason | null;
  // The reason in words.
  closedMessage: string | null;
  // Null = can publish.
  publishBlocker: string | null;
  // Null = can edit.
  lockedReason: string | null;
  // Null = can delete.
  deleteBlocker: string | null;
};
