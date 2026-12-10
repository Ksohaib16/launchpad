import type { ComponentConfig } from "@puckeditor/core";
import { emptyColumn } from "@/components/landing/blocks/layout/column";
import { LayoutBox } from "@/components/landing/blocks/layout/layout-context";
import { GAPS, sizeField } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { LandingBlocks } from "@/types/landing";

export const Row: ComponentConfig<LandingBlocks["Row"]> = {
  label: "Row",
  fields: {
    content: { type: "slot" },
    gap: sizeField("Gap"),
  },
  defaultProps: {
    content: [emptyColumn(), emptyColumn()],
    gap: "md",
  },
  render: ({ content: Content, gap }) => (
    <LayoutBox>
      <Content
        className={cn(
          "flex flex-col *:min-w-0 *:flex-1 @md:flex-row",
          GAPS[gap],
        )}
        minEmptyHeight={80}
      />
    </LayoutBox>
  ),
};
