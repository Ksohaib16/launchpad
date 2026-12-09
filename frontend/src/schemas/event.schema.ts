import { z } from "zod";
import { EVENT_CATEGORIES, EVENT_MODES } from "@/lib/events";
import { imageFile } from "@/schemas/image.schema";

const meetingLink = z.url({ protocol: /^https?$/ });

export const eventSchema = z
  .object({
    name: z.string().trim().min(1, "Enter the event name").max(150),
    category: z.enum(
      EVENT_CATEGORIES.map(({ value }) => value),
      "Choose a category",
    ),
    description: z.string().trim().min(1, "Describe the event").max(5000),
    date: z.string().min(1, "Choose a date"),
    startTime: z.string().min(1, "Choose a start time"),
    endTime: z.string().min(1, "Choose an end time"),
    mode: z.enum(EVENT_MODES.map(({ value }) => value)),
    location: z
      .string()
      .trim()
      .min(1, "Enter the venue or meeting link")
      .max(300),
    organizerName: z
      .string()
      .trim()
      .min(1, "Enter the organizer's name")
      .max(150),
    contactEmail: z.email("Enter a valid email address").trim().toLowerCase(),
    contactPhone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 -]{7,20}$/, "Enter a valid phone number"),
    media: z.object({
      banner: imageFile.optional(),
      logo: imageFile.optional(),
      gallery: z.array(imageFile),
      removedGalleryKeys: z.array(z.string()),
    }),
  })
  .refine((event) => event.endTime > event.startTime, {
    path: ["endTime"],
    message: "End time must be after the start time",
  })
  .refine(
    (event) =>
      event.mode === "OFFLINE" || meetingLink.safeParse(event.location).success,
    {
      path: ["location"],
      message: "Enter a meeting link starting with https://",
    },
  );

export type EventInput = z.infer<typeof eventSchema>;
export type EventDetails = Omit<EventInput, "media">;
