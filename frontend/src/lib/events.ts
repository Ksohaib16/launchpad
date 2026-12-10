import { format } from "date-fns";
import type { DefaultValues } from "react-hook-form";
import { toIso } from "@/lib/dates";
import type { EventDetails, EventInput } from "@/schemas/event.schema";
import type { EventPayload, OrgEvent } from "@/types/event";
import type { User } from "@/types/user";

export const EVENT_CATEGORIES = [
  { value: "CONFERENCE", label: "Conference" },
  { value: "WORKSHOP", label: "Workshop" },
  { value: "MEETUP", label: "Meetup" },
  { value: "WEBINAR", label: "Webinar" },
  { value: "HACKATHON", label: "Hackathon" },
  { value: "CULTURAL", label: "Cultural" },
  { value: "SPORTS", label: "Sports" },
  { value: "OTHER", label: "Other" },
] as const;

export const EVENT_MODES = [
  { value: "OFFLINE", label: "In person" },
  { value: "ONLINE", label: "Online" },
] as const;

export function categoryLabel(category: OrgEvent["category"]) {
  return EVENT_CATEGORIES.find(({ value }) => value === category)?.label;
}

const noMedia = { gallery: [], removedGalleryKeys: [] };

export function newEventInput(user: User): DefaultValues<EventInput> {
  return {
    name: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    mode: "OFFLINE",
    location: "",
    organizerName: user.name,
    contactEmail: user.email,
    contactPhone: user.phone,
    media: noMedia,
  };
}

export function toEventInput(event: OrgEvent): EventInput {
  return {
    name: event.name,
    category: event.category,
    description: event.description,
    date: format(event.startsAt, "yyyy-MM-dd"),
    startTime: format(event.startsAt, "HH:mm"),
    endTime: format(event.endsAt, "HH:mm"),
    mode: event.mode,
    location: event.location,
    organizerName: event.organizerName,
    contactEmail: event.contactEmail,
    contactPhone: event.contactPhone,
    media: noMedia,
  };
}

export function toEventPayload({
  date,
  startTime,
  endTime,
  ...details
}: EventDetails): EventPayload {
  return {
    ...details,
    startsAt: toIso(date, startTime),
    endsAt: toIso(date, endTime),
  };
}

// Shown on the error page when someone opens a locked editor by URL.
export const EVENT_LOCKED =
  "This event is published. Unpublish it to make changes.";

// The current page of a published event is live, so it is locked.
export function isLivePage(event: OrgEvent, pageId: string) {
  return event.status === "PUBLISHED" && event.currentPageId === pageId;
}
