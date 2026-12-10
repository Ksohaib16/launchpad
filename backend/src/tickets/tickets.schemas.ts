import { z } from 'zod';
import { dateTime } from '../common/schemas.js';
import { TicketType } from '../generated/prisma/enums.js';

const MAX_SEATS = 100_000;

const ticketSchema = z.object({
  // Empty for a new ticket type; the id of an existing one to update it.
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(200),
  type: z.enum(TicketType),
  seats: z.number().int().min(1).max(MAX_SEATS),
});

export const ticketsSchema = z
  .object({
    tickets: z
      .array(ticketSchema)
      .min(1)
      .max(10)
      .refine(
        (tickets) =>
          new Set(tickets.map(({ name }) => name.toLowerCase())).size ===
          tickets.length,
        'Each ticket type needs its own name',
      ),
    capacity: z.number().int().min(1).max(MAX_SEATS).nullable(),
    registrationOpensAt: dateTime.nullable(),
    registrationClosesAt: dateTime.nullable(),
  })
  .refine(
    ({ tickets, capacity }) =>
      capacity === null ||
      capacity <= tickets.reduce((total, { seats }) => total + seats, 0),
    {
      path: ['capacity'],
      message: "Can't be more than the seats of all ticket types together",
    },
  )
  .refine(
    ({ registrationOpensAt: opens, registrationClosesAt: closes }) =>
      !opens || !closes || opens < closes,
    {
      path: ['registrationClosesAt'],
      message: 'Registration must close after it opens',
    },
  );
export type TicketsDto = z.infer<typeof ticketsSchema>;
