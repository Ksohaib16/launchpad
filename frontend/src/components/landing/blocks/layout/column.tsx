import type { ComponentConfig, Fields } from "@puckeditor/core";
import { colorField } from "@/components/landing/color-field";
import { LayoutBox } from "@/components/landing/blocks/layout/layout-context";
import { STACK } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

type ColumnProps = LandingBlocks["Column"];

const PADDING: Record<ColumnProps["padding"], string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-10",
};

// Spans start at medium widths, where the grid gets more than one column.
const COLUMN_SPANS: Record<ColumnProps["span"], string> = {
  "1": "",
  "2": "@md:col-span-2",
  full: "col-span-full",
};
const ROW_SPANS: Record<ColumnProps["rows"], string> = {
  "1": "",
  "2": "@md:row-span-2",
};

// A sticky column stays in view while the rest of the page scrolls. Others
// fill their cell, so tiles in a grid row are the same height.
const STICKY: Record<ColumnProps["sticky"], string> = {
  no: "h-full",
  yes: "@md:sticky @md:top-6",
};

const columnFields: Fields<ColumnProps> = {
  content: { type: "slot" },
  background: colorField("Background colour", true),
  border: colorField("Border colour", true),
  padding: {
    type: "radio",
    label: "Padding",
    options: [
      { label: "None", value: "none" },
      { label: "S", value: "sm" },
      { label: "M", value: "md" },
      { label: "L", value: "lg" },
    ],
  },
  sticky: {
    type: "radio",
    label: "Stay in view when scrolling",
    options: [
      { label: "No", value: "no" },
      { label: "Yes", value: "yes" },
    ],
  },
  span: {
    type: "radio",
    label: "Width in the grid",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "Full row", value: "full" },
    ],
  },
  rows: {
    type: "radio",
    label: "Height in the grid",
    options: [
      { label: "1 row", value: "1" },
      { label: "2 rows", value: "2" },
    ],
  },
};

export const emptyColumnProps: Omit<ColumnProps, "content"> = {
  background: "",
  border: "",
  padding: "none",
  span: "1",
  rows: "1",
  sticky: "no",
};

// An empty Column, as the starting content of a Row or Grid. Puck gives it
// an id when the Row or Grid is added.
export const emptyColumn = () => ({
  type: "Column",
  props: { ...emptyColumnProps, content: [] },
});

export const Column: ComponentConfig<ColumnProps> = {
  label: "Column",
  // Rendered without Puck's wrapper, so it can be a grid cell that spans
  // columns and rows. Puck then needs the drag ref on its own element.
  inline: true,
  fields: columnFields,
  resolveFields: (_data, { parent }) => {
    const visible = parent?.type === "Grid";
    return {
      ...columnFields,
      span: { ...columnFields.span, visible },
      rows: { ...columnFields.rows, visible },
    };
  },
  defaultProps: { ...emptyColumnProps, content: [] },
  // The outer box is the grid cell. The editor sets `position: relative` on
  // it, so the sticky option goes on the inner box.
  render: ({ content: Content, puck, ...props }) => (
    <LayoutBox
      ref={puck.dragRef}
      className={cn(COLUMN_SPANS[props.span], ROW_SPANS[props.rows])}
    >
      <div
        className={cn(
          "rounded-3xl",
          PADDING[props.padding],
          STICKY[props.sticky],
          props.border && "border",
        )}
        style={{ backgroundColor: props.background, borderColor: props.border }}
      >
        <Content className={STACK} minEmptyHeight={60} />
      </div>
    </LayoutBox>
  ),
};
