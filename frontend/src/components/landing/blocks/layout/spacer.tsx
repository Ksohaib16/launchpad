import type { ComponentConfig } from "@puckeditor/core";
import { sizeField } from "@/components/landing/blocks/shared";
import type { LandingBlocks, Size } from "@/types/landing";

const HEIGHTS: Record<Size, string> = { sm: "h-4", md: "h-10", lg: "h-20" };

export const Spacer: ComponentConfig<LandingBlocks["Spacer"]> = {
  label: "Spacer",
  fields: { size: sizeField("Size") },
  defaultProps: { size: "md" },
  render: ({ size }) => <div className={HEIGHTS[size]} />,
};
