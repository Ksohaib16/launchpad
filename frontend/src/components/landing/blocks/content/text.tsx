import type { ComponentConfig } from "@puckeditor/core";
import {
  alignField,
  sizeField,
  TEXT_ALIGN,
} from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks, Size } from "@/types/landing";

const SIZES: Record<Size, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export const Text: ComponentConfig<LandingBlocks["Text"]> = {
  label: "Text",
  fields: {
    text: { type: "textarea", label: "Text" },
    size: sizeField("Size"),
    muted: {
      type: "radio",
      label: "Muted",
      options: [
        { label: "No", value: "no" },
        { label: "Yes", value: "yes" },
      ],
    },
    align: alignField,
  },
  defaultProps: {
    text: "Write something here.",
    size: "md",
    muted: "no",
    align: "left",
  },
  render: ({ text, size, muted, align }) => (
    <p
      className={cn(
        "whitespace-pre-line",
        SIZES[size],
        TEXT_ALIGN[align],
        muted === "yes" && "opacity-70",
      )}
    >
      {text}
    </p>
  ),
};
