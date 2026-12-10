import type { Event, TicketCategory } from '../generated/prisma/client.js';

export type EventImage = 'bannerKey' | 'logoKey';

export type EventResponse = Omit<Event, EventImage | 'galleryKeys'> & {
  bannerUrl: string | null;
  logoUrl: string | null;
  gallery: { key: string; url: string }[];
  tickets: TicketCategory[];
};
