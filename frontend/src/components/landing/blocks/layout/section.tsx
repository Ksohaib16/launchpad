import type { ComponentConfig } from "@puckeditor/core";
import { colorField } from "@/components/landing/color-field";
import { InsideLayout } from "@/components/landing/blocks/layout/layout-context";
import { sizeField, STACK } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks, Size } from "@/types/landing";

type SectionProps = LandingBlocks["Section"];

const PADDING: Record<Size, string> = { sm: "py-6", md: "py-12", lg: "py-20" };

const WIDTHS: Record<SectionProps["width"], string> = {
  narrow: "max-w-xl",
  normal: "max-w-3xl",
  wide: "max-w-4xl",
  full: "max-w-6xl",
};

export const Section: ComponentConfig<SectionProps> = {
  label: "Section",
  fields: {
    content: { type: "slot" },
    background: colorField("Background colour", true),
    border: colorField("Border colour", true),
    padding: sizeField("Padding"),
    width: {
      type: "radio",
      label: "Width",
      options: [
        { label: "Narrow", value: "narrow" },
        { label: "Normal", value: "normal" },
        { label: "Wide", value: "wide" },
        { label: "Extra wide", value: "full" },
      ],
    },
  },
  defaultProps: {
    content: [],
    background: "",
    border: "",
    padding: "md",
    width: "normal",
  },
  render: ({ content: Content, background, border, padding, width }) => (
    <section
      className={cn(PADDING[padding], border && "border-y")}
      style={{ backgroundColor: background, borderColor: border }}
    >
      <div className={cn("mx-auto px-6", WIDTHS[width])}>
        <InsideLayout value>
          <Content className={STACK} minEmptyHeight={80} />
        </InsideLayout>
      </div>
    </section>
  ),
};
