import type { EVENT_CATEGORIES, EVENT_MODES } from "@/lib/events";
import type { FormField } from "@/types/form";

export type EventCategory = (typeof EVENT_CATEGORIES)[number]["value"];

export type EventMode = (typeof EVENT_MODES)[number]["value"];

export type EventStatus = "DRAFT" | "PUBLISHED";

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
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export type EventPayload = Omit<
  OrgEvent,
  | "id"
  | "bannerUrl"
  | "logoUrl"
  | "gallery"
  | "currentPageId"
  | "formFields"
  | "status"
  | "createdAt"
  | "updatedAt"
>;
