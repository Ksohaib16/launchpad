import type { ComponentConfig } from "@puckeditor/core";
import { alignField, TEXT_ALIGN } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

type HeadingProps = LandingBlocks["Heading"];

const LEVELS: Record<HeadingProps["level"], string> = {
  label: "text-xs font-semibold tracking-widest text-(--accent) uppercase",
  h1: "text-4xl font-bold tracking-tight @md:text-5xl",
  h2: "text-3xl font-semibold tracking-tight",
  h3: "text-xl font-semibold",
};

export const Heading: ComponentConfig<HeadingProps> = {
  label: "Heading",
  fields: {
    text: { type: "text", label: "Text" },
    level: {
      type: "radio",
      label: "Level",
      options: [
        { label: "Label", value: "label" },
        { label: "H1", value: "h1" },
        { label: "H2", value: "h2" },
        { label: "H3", value: "h3" },
      ],
    },
    align: alignField,
  },
  defaultProps: { text: "Heading", level: "h2", align: "left" },
  render: ({ text, level, align }) => {
    // A label is the small line above a heading, so it is not a heading tag.
    const Tag = level === "label" ? "p" : level;
    return <Tag className={cn(LEVELS[level], TEXT_ALIGN[align])}>{text}</Tag>;
  },
};
