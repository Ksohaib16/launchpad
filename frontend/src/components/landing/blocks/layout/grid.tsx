import type { ComponentConfig } from "@puckeditor/core";
import { emptyColumn } from "@/components/landing/blocks/layout/column";
import { LayoutBox } from "@/components/landing/blocks/layout/layout-context";
import { GAPS, sizeField } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

type GridProps = LandingBlocks["Grid"];

// Phones get one column. Four columns drop to two on medium widths.
const COLUMNS: Record<GridProps["columns"], string> = {
  "2": "@md:grid-cols-2",
  "3": "@md:grid-cols-3",
  "4": "@md:grid-cols-2 @3xl:grid-cols-4",
};

export const Grid: ComponentConfig<GridProps> = {
  label: "Grid",
  fields: {
    content: { type: "slot", allow: ["Column"] },
    columns: {
      type: "radio",
      label: "Columns",
      options: [
        { label: "2", value: "2" },
        { label: "3", value: "3" },
        { label: "4", value: "4" },
      ],
    },
    gap: sizeField("Gap"),
  },
  defaultProps: {
    content: [emptyColumn(), emptyColumn(), emptyColumn()],
    columns: "3",
    gap: "sm",
  },
  // Dense packing fills holes left by wide or tall columns.
  render: ({ content: Content, columns, gap }) => (
    <LayoutBox>
      <Content
        className={cn(
          "grid grid-flow-dense grid-cols-1",
          COLUMNS[columns],
          GAPS[gap],
        )}
        minEmptyHeight={80}
      />
    </LayoutBox>
  ),
};
