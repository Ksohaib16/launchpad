import { z } from 'zod';
import { dateTime, email, phone } from '../common/schemas.js';
import {
  EventCategory,
  EventMode,
  EventStatus,
} from '../generated/prisma/enums.js';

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
    contactEmail: email,
    contactPhone: phone,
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

export const registrationSchema = z.object({ closed: z.boolean() });
export type RegistrationDto = z.infer<typeof registrationSchema>;

// Cancel has its own route because it sends emails.
export const eventStatusSchema = z.object({
  status: z.enum([EventStatus.DRAFT, EventStatus.PUBLISHED]),
});
export type EventStatusDto = z.infer<typeof eventStatusSchema>;

export const FIELD_TYPES = [
  'short_text',
  'long_text',
  'email',
  'phone',
  'number',
  'date',
  'dropdown',
  'radio',
  'checkboxes',
] as const;
const CHOICE_TYPES: readonly string[] = ['dropdown', 'radio', 'checkboxes'];

// One extra question on the registration form. min and max are a number's
// range, or a text answer's length.
const formFieldSchema = z
  .object({
    id: z.string().min(1).max(50),
    type: z.enum(FIELD_TYPES),
    label: z.string().trim().min(1).max(200),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1).max(100)).max(20),
    min: z.number().int().nullable(),
    max: z.number().int().nullable(),
  })
  .refine(
    (field) => !CHOICE_TYPES.includes(field.type) || field.options.length > 0,
    { path: ['options'], message: 'Add at least one option' },
  )
  .refine(
    (field) =>
      field.min === null || field.max === null || field.min <= field.max,
    { path: ['max'], message: 'Max must be at least the min' },
  );

export type FormField = z.infer<typeof formFieldSchema>;

export const eventFormSchema = z.object({
  fields: z
    .array(formFieldSchema)
    .max(30)
    .refine(
      (fields) =>
        new Set(fields.map((field) => field.id)).size === fields.length,
      'Each question needs its own id',
    ),
});
export type EventFormDto = z.infer<typeof eventFormSchema>;
