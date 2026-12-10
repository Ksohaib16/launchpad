import type { Config, Fields, PuckContext } from "@puckeditor/core";
import {
  ButtonBlock,
  CardBlock,
  ContactInfoBlock,
  EventDetailsBlock,
  EventHeaderBlock,
  HeadingBlock,
  ImageBlock,
  LandingShell,
  PhotoGalleryBlock,
  SectionBlock,
  SeparatorBlock,
  SpacerBlock,
  TextBlock,
} from "@/components/landing/landing-blocks";
import { colorField } from "@/components/landing/color-field";
import { DEFAULT_THEME } from "@/components/landing/landing-templates";
import type { OrgEvent } from "@/types/event";
import type { Align, LandingBlocks, LandingRoot, Size } from "@/types/landing";

// The builder and the public page pass the event in as Puck metadata.
function eventOf(puck: PuckContext): OrgEvent {
  return puck.metadata.event;
}

// Fields that several blocks share.
const alignField: Fields<{ align: Align }>["align"] = {
  type: "radio",
  label: "Align",
  options: [
    { label: "Left", value: "left" },
    { label: "Center", value: "center" },
    { label: "Right", value: "right" },
  ],
};

const sizeField = (label: string): Fields<{ size: Size }>["size"] => ({
  type: "radio",
  label,
  options: [
    { label: "S", value: "sm" },
    { label: "M", value: "md" },
    { label: "L", value: "lg" },
  ],
});

// Blocks inside a slot are stacked with a gap between them.
const stack = "flex flex-col gap-4";

export const landingConfig: Config<LandingBlocks, LandingRoot> = {
  categories: {
    layout: {
      title: "Layout",
      components: ["Section", "Columns", "Card", "Separator", "Spacer"],
    },
    content: {
      title: "Content",
      components: ["Heading", "Text", "Button", "Image"],
    },
    event: {
      title: "Event",
      components: [
        "EventHeader",
        "EventDetails",
        "ContactInfo",
        "PhotoGallery",
      ],
    },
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
  components: {
    Section: {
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
      render: ({ content: Content, ...props }) => (
        <SectionBlock {...props}>
          <Content className={stack} minEmptyHeight={80} />
        </SectionBlock>
      ),
    },
    Columns: {
      label: "Columns",
      fields: {
        count: {
          type: "radio",
          label: "Columns",
          options: [
            { label: "2", value: "2" },
            { label: "3", value: "3" },
          ],
        },
        first: { type: "slot", disallow: ["Section", "Columns"] },
        second: { type: "slot", disallow: ["Section", "Columns"] },
        third: { type: "slot", disallow: ["Section", "Columns"] },
      },
      defaultProps: { count: "2", first: [], second: [], third: [] },
      render: ({ count, first: First, second: Second, third: Third }) => (
        <div
          className={`grid gap-6 ${count === "3" ? "@md:grid-cols-3" : "@md:grid-cols-2"}`}
        >
          <First className={stack} minEmptyHeight={80} />
          <Second className={stack} minEmptyHeight={80} />
          {count === "3" && <Third className={stack} minEmptyHeight={80} />}
        </div>
      ),
    },
    Card: {
      label: "Card",
      fields: {
        content: { type: "slot", disallow: ["Section", "Columns", "Card"] },
        background: colorField("Background colour", true),
        border: colorField("Border colour", true),
        padding: sizeField("Padding"),
      },
      defaultProps: {
        content: [],
        background: "",
        border: "#e5e7eb",
        padding: "md",
      },
      render: ({ content: Content, ...props }) => (
        <CardBlock {...props}>
          <Content className={stack} minEmptyHeight={60} />
        </CardBlock>
      ),
    },
    Separator: {
      label: "Separator",
      render: SeparatorBlock,
    },
    Spacer: {
      label: "Spacer",
      fields: { size: sizeField("Size") },
      defaultProps: { size: "md" },
      render: SpacerBlock,
    },
    Heading: {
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
      render: HeadingBlock,
    },
    Text: {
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
      render: TextBlock,
    },
    Button: {
      label: "Button",
      fields: {
        label: { type: "text", label: "Label" },
        link: {
          type: "radio",
          label: "Goes to",
          options: [
            { label: "Registration", value: "register" },
            { label: "A website", value: "url" },
          ],
        },
        url: { type: "text", label: "Website (https://…)" },
        variant: {
          type: "radio",
          label: "Style",
          options: [
            { label: "Solid", value: "solid" },
            { label: "Outline", value: "outline" },
          ],
        },
        align: alignField,
      },
      defaultProps: {
        label: "Register",
        link: "register",
        url: "",
        variant: "solid",
        align: "left",
      },
      render: ButtonBlock,
    },
    Image: {
      label: "Image",
      fields: {
        source: {
          type: "select",
          label: "Image",
          options: [
            { label: "Banner", value: "banner" },
            { label: "Logo", value: "logo" },
            ...[0, 1, 2, 3, 4].map((index) => ({
              label: `Photo ${index + 1}`,
              value: `photo-${index}`,
            })),
          ],
        },
        url: { type: "text", label: "Or an image link (https://…)" },
        shape: {
          type: "radio",
          label: "Shape",
          options: [
            { label: "Rounded", value: "rounded" },
            { label: "Square", value: "square" },
            { label: "Circle", value: "circle" },
          ],
        },
        size: {
          type: "radio",
          label: "Size",
          options: [
            { label: "S", value: "sm" },
            { label: "M", value: "md" },
            { label: "Full", value: "full" },
          ],
        },
      },
      defaultProps: {
        source: "banner",
        url: "",
        shape: "rounded",
        size: "full",
      },
      render: ({ puck, ...props }) => (
        <ImageBlock {...props} event={eventOf(puck)} />
      ),
    },
    EventHeader: {
      label: "Event header",
      fields: {
        style: {
          type: "radio",
          label: "Style",
          options: [
            { label: "Banner", value: "banner" },
            { label: "Centered", value: "centered" },
            { label: "Plain", value: "plain" },
          ],
        },
        heading: { type: "text", label: "Heading" },
        tagline: { type: "textarea", label: "Tagline" },
        url: {
          type: "text",
          label: "Background image link (https://…)",
        },
      },
      defaultProps: { style: "banner", heading: "", tagline: "", url: "" },
      render: ({ puck, ...props }) => (
        <EventHeaderBlock {...props} event={eventOf(puck)} />
      ),
    },
    EventDetails: {
      label: "Date and place",
      fields: { align: alignField },
      defaultProps: { align: "left" },
      render: ({ puck, ...props }) => (
        <EventDetailsBlock {...props} event={eventOf(puck)} />
      ),
    },
    ContactInfo: {
      label: "Contact details",
      fields: { align: alignField },
      defaultProps: { align: "left" },
      render: ({ puck, ...props }) => (
        <ContactInfoBlock {...props} event={eventOf(puck)} />
      ),
    },
    PhotoGallery: {
      label: "Photo gallery",
      fields: {
        columns: {
          type: "radio",
          label: "Columns",
          options: [
            { label: "2", value: "2" },
            { label: "3", value: "3" },
          ],
        },
      },
      defaultProps: { columns: "3" },
      render: ({ puck, ...props }) => (
        <PhotoGalleryBlock {...props} event={eventOf(puck)} />
      ),
    },
  },
};
