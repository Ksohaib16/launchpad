import { z } from "zod";
import { TICKET_TYPES } from "@/lib/tickets";
import type { OrgEvent } from "@/types/event";

const seats = z
  .string()
  .trim()
  .regex(/^[1-9]\d*$/, "Enter a whole number above 0");

const total = (tickets: { seats: string }[]) =>
  tickets.reduce((sum, ticket) => sum + Number(ticket.seats), 0);

// The ticket editor's fields. Inputs stay text, and are turned into numbers
// and dates on save.
const ticketsFields = z
  .object({
    tickets: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z.string().trim().min(1, "Name the ticket type").max(60),
          description: z.string().trim().max(200),
          type: z.enum(TICKET_TYPES.map(({ value }) => value)),
          seats,
        }),
      )
      .superRefine((tickets, ctx) => {
        const names = tickets.map(({ name }) => name.trim().toLowerCase());
        names.forEach((name, index) => {
          if (names.indexOf(name) !== index) {
            ctx.addIssue({
              code: "custom",
              path: [index, "name"],
              message: "Each ticket type needs its own name",
            });
          }
        });
      }),
    capacity: z.union([z.literal(""), seats]),
    registrationOpensAt: z.string(),
    registrationClosesAt: z.string(),
  })
  .refine(
    ({ tickets, capacity }) =>
      capacity === "" || Number(capacity) <= total(tickets),
    {
      path: ["capacity"],
      message: "Can't be more than the seats of all ticket types together",
    },
  )
  .refine(
    ({ registrationOpensAt: opens, registrationClosesAt: closes }) =>
      !opens || !closes || opens < closes,
    {
      path: ["registrationClosesAt"],
      message: "Registration must close after it opens",
    },
  );

export type TicketsInput = z.infer<typeof ticketsFields>;

// The same rules the server checks, including the event's own dates:
// registration opens before the event starts and closes by its end.
export const ticketsFormSchema = (
  event: Pick<OrgEvent, "startsAt" | "endsAt">,
) =>
  ticketsFields
    .refine(
      ({ registrationOpensAt: opens }) =>
        !opens || new Date(opens) < new Date(event.startsAt),
      {
        path: ["registrationOpensAt"],
        message: "Registration must open before the event starts",
      },
    )
    .refine(
      ({ registrationClosesAt: closes }) =>
        !closes || new Date(closes) <= new Date(event.endsAt),
      {
        path: ["registrationClosesAt"],
        message: "Registration must close by the time the event ends",
      },
    );
