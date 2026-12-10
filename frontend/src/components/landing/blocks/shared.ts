import type { Fields, PuckContext } from "@puckeditor/core";
import type { OrgEvent } from "@/types/event";
import type { Align, Size } from "@/types/landing";

// The builder and the event site pass the event in as Puck metadata, with
// where Register buttons go. The builder leaves that out, so they go nowhere.
export function eventOf(puck: PuckContext): OrgEvent {
  return puck.metadata.event;
}

export function registerHrefOf(puck: PuckContext): string {
  return puck.metadata.registerHref ?? "#";
}

export const alignField: Fields<{ align: Align }>["align"] = {
  type: "radio",
  label: "Align",
  options: [
    { label: "Left", value: "left" },
    { label: "Center", value: "center" },
    { label: "Right", value: "right" },
  ],
};

export const sizeField = (label: string): Fields<{ size: Size }>["size"] => ({
  type: "radio",
  label,
  options: [
    { label: "S", value: "sm" },
    { label: "M", value: "md" },
    { label: "L", value: "lg" },
  ],
});

export const STACK = "flex flex-col gap-4";

export const GAPS: Record<Size, string> = {
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-10",
};

export const TEXT_ALIGN: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export const JUSTIFY: Record<Align, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

export const ALIGN_ITEMS: Record<Align, string> = {
  left: "items-start",
  center: "items-center",
  right: "items-end",
};
