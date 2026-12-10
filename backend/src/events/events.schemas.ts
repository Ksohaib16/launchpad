import { z } from 'zod';
import {
  EventCategory,
  EventMode,
  EventStatus,
} from '../generated/prisma/enums.js';

const dateTime = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));

const meetingLink = z.url({ protocol: /^https?$/ });

export const eventSchema = z
  .object({
    name: z.string().trim().min(1).max(150),
    description: z.string().trim().min(1).max(5000),
    category: z.enum(EventCategory),
    mode: z.enum(EventMode),
    location: z.string().trim().min(1).max(300),
    startsAt: dateTime,
    endsAt: dateTime,
    organizerName: z.string().trim().min(1).max(150),
    contactEmail: z.email().trim().toLowerCase(),
    contactPhone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 -]{7,20}$/, 'Invalid phone number'),
  })
  .refine((event) => event.endsAt > event.startsAt, {
    path: ['endsAt'],
    message: 'End time must be after the start time',
  })
  .refine(
    (event) =>
      event.mode !== 'ONLINE' || meetingLink.safeParse(event.location).success,
    {
      path: ['location'],
      message: 'Enter a meeting link starting with https://',
    },
  );
export type EventDto = z.infer<typeof eventSchema>;

export const eventStatusSchema = z.object({ status: z.enum(EventStatus) });
export type EventStatusDto = z.infer<typeof eventStatusSchema>;
