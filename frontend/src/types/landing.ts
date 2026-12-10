import type { Data, Slot } from "@puckeditor/core";

export type Align = "left" | "center" | "right";
export type Size = "sm" | "md" | "lg";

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
    width: "narrow" | "normal" | "wide" | "full";
  };
  Row: { content: Slot; gap: Size };
  Grid: { content: Slot; columns: "2" | "3" | "4"; gap: Size };
  Column: {
    content: Slot;
    background: string;
    border: string;
    padding: "none" | Size;
    span: "1" | "2" | "full";
    rows: "1" | "2";
    sticky: "no" | "yes";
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
    width: "auto" | "full";
  };
  Image: {
    source: string;
    url: string;
    shape: "rounded" | "square" | "tile" | "circle";
    size: "sm" | "md" | "full";
  };
  EventHeader: {
    style: "banner" | "centered" | "plain";
    heading: string;
    tagline: string;
    url: string;
  };
  EventDetails: { align: Align; style: "list" | "tiles" };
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

export type PageDraft = Pick<SavedPage, "name" | "content">;
