import type { Data, Slot } from "@puckeditor/core";

export type Align = "left" | "center" | "right";
export type Size = "sm" | "md" | "lg";

// Page-wide settings: Page settings in the builder.
export interface LandingRoot {
  background: string;
  text: string;
  accentColor: string;
  font: "sans" | "serif" | "mono";
}

// Every block the builder offers, and the props each one stores. Slot props
// are drop areas that hold more blocks.
export interface LandingBlocks {
  // Colours are hex values; "" means no colour.
  Section: {
    content: Slot;
    background: string;
    border: string;
    padding: Size;
    width: "narrow" | "normal" | "wide";
  };
  Columns: {
    count: "2" | "3";
    first: Slot;
    second: Slot;
    third: Slot;
  };
  Card: {
    content: Slot;
    background: string;
    border: string;
    padding: Size;
  };
  Separator: object;
  Spacer: { size: Size };
  Heading: { text: string; level: "label" | "h1" | "h2" | "h3"; align: Align };
  Text: { text: string; size: Size; muted: "yes" | "no"; align: Align };
  Button: {
    label: string;
    link: "register" | "url";
    url: string;
    variant: "solid" | "outline";
    align: Align;
  };
  Image: {
    source: string;
    url: string;
    shape: "rounded" | "square" | "circle";
    size: "sm" | "md" | "full";
  };
  EventHeader: {
    style: "banner" | "centered" | "plain";
    heading: string;
    tagline: string;
    url: string;
  };
  EventDetails: { align: Align };
  ContactInfo: { align: Align };
  PhotoGallery: { columns: "2" | "3" };
}

export type LandingPage = Data<LandingBlocks, LandingRoot>;

// A landing page saved for an event. An event can have many; its
// currentPageId says which one people see.
export interface SavedPage {
  id: string;
  eventId: string;
  name: string;
  content: LandingPage;
  updatedAt: string;
}

// What the editor saves.
export type PageDraft = Pick<SavedPage, "name" | "content">;
