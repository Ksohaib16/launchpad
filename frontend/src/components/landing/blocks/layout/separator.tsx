import type { ComponentConfig } from "@puckeditor/core";
import type { LandingBlocks } from "@/types/landing";

export const Separator: ComponentConfig<LandingBlocks["Separator"]> = {
  label: "Separator",
  render: () => <hr className="border-current/15" />,
};
