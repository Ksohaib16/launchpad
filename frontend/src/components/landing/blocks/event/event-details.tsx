import type { ComponentConfig } from "@puckeditor/core";
import {
  EventFacts,
  EventSummary,
} from "@/components/landing/blocks/event-info";
import {
  ALIGN_ITEMS,
  alignField,
  eventOf,
} from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

export const EventDetails: ComponentConfig<LandingBlocks["EventDetails"]> = {
  label: "Date and place",
  fields: {
    align: alignField,
    style: {
      type: "radio",
      label: "Style",
      options: [
        { label: "List", value: "list" },
        { label: "Tiles", value: "tiles" },
      ],
    },
  },
  defaultProps: { align: "left", style: "list" },
  render: ({ puck, align, style }) =>
    style === "tiles" ? (
      <EventSummary event={eventOf(puck)} />
    ) : (
      <EventFacts
        event={eventOf(puck)}
        className={cn("flex-col", ALIGN_ITEMS[align])}
      />
    ),
};
