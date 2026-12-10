import type { Config } from "@puckeditor/core";
import { contentBlocks } from "@/components/landing/blocks/content";
import { eventBlocks } from "@/components/landing/blocks/event";
import { layoutBlocks } from "@/components/landing/blocks/layout";
import { colorField } from "@/components/landing/color-field";
import { LandingShell } from "@/components/landing/landing-shell";
import { DEFAULT_THEME } from "@/components/landing/landing-templates";
import type { LandingBlocks, LandingRoot } from "@/types/landing";

const namesOf = <Blocks extends object>(blocks: Blocks) =>
  Object.keys(blocks) as (keyof Blocks & keyof LandingBlocks)[];

export const landingConfig: Config<LandingBlocks, LandingRoot> = {
  categories: {
    layout: { title: "Layout", components: namesOf(layoutBlocks) },
    content: { title: "Content", components: namesOf(contentBlocks) },
    event: { title: "Event details", components: namesOf(eventBlocks) },
  },
  components: {
    ...layoutBlocks,
    ...contentBlocks,
    ...eventBlocks,
  },
  root: {
    fields: {
      background: colorField("Background colour"),
      text: colorField("Text colour"),
      accentColor: colorField("Accent colour"),
      font: {
        type: "select",
        label: "Font",
        options: [
          { label: "Sans serif", value: "sans" },
          { label: "Serif", value: "serif" },
          { label: "Monospace", value: "mono" },
        ],
      },
    },
    defaultProps: DEFAULT_THEME,
    render: ({ children, ...root }) => (
      <LandingShell root={root}>{children}</LandingShell>
    ),
  },
};
