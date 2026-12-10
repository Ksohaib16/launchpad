import type { WithSlotProps } from "@puckeditor/core";
import type { OrgEvent } from "@/types/event";
import type {
  Align,
  LandingBlocks,
  LandingPage,
  LandingRoot,
} from "@/types/landing";

// Creates a block with a unique id, the way Puck stores it.
function block<Type extends keyof LandingBlocks>(
  type: Type,
  props: WithSlotProps<LandingBlocks[Type], LandingBlocks>,
) {
  return { type, props: { id: `${type}-${crypto.randomUUID()}`, ...props } };
}

type Content = LandingPage["content"];
type SectionProps = Omit<LandingBlocks["Section"], "content">;

// Short helpers so each template reads like the page it builds.
const section = (content: Content, style: Partial<SectionProps> = {}) =>
  block("Section", {
    background: "",
    border: "",
    padding: "lg",
    width: "wide",
    ...style,
    content,
  });

const columns = (first: Content, second: Content, third: Content = []) =>
  block("Columns", { count: third.length ? "3" : "2", first, second, third });

const card = (background: string, content: Content, border = "") =>
  block("Card", { background, border, padding: "md", content });

const heading = (
  text: string,
  level: LandingBlocks["Heading"]["level"],
  align: Align = "left",
) => block("Heading", { text, level, align });

const text = (
  value: string,
  {
    size = "md",
    muted = "yes",
    align = "left",
  }: Partial<LandingBlocks["Text"]> = {},
) => block("Text", { text: value, size, muted, align });

// A solid button that goes to registration.
const button = (label: string, align: Align = "left") =>
  block("Button", {
    label,
    link: "register",
    url: "",
    variant: "solid",
    align,
  });

const separator = () => block("Separator", {});

// Sample photos from Unsplash (free to use under the Unsplash license).
const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

const image = (
  url: string,
  shape: LandingBlocks["Image"]["shape"] = "rounded",
) => block("Image", { source: "banner", url, shape, size: "full" });

// Templates use a sample header photo only when the event has no banner. The
// heading stays empty so it shows the event's name, even on a copied page.
const header = (
  event: OrgEvent,
  style: LandingBlocks["EventHeader"]["style"],
  sample = "",
) =>
  block("EventHeader", {
    style,
    heading: "",
    tagline: "",
    url: event.bannerUrl ? "" : sample,
  });

// The page settings of a new page, and of the Classic template.
export const DEFAULT_THEME: LandingRoot = {
  background: "#ffffff",
  text: "#1e293b",
  accentColor: "#2563eb",
  font: "sans",
};

interface Template {
  name: string;
  description: string;
  theme: LandingRoot;
  blocks: (event: OrgEvent) => Content;
}

// Each template is a complete starting page with its own colours and font,
// and sample text for the organizer to replace. Every block stays editable.
const TEMPLATES: Template[] = [
  {
    name: "Classic",
    description: "Conference with schedule.",
    theme: DEFAULT_THEME,
    blocks: (event) => [
      header(event, "banner", photo("1540575467063-178a50c2df87")),
      section([
        columns(
          [
            heading("About", "label"),
            heading("About the event", "h2"),
            text(event.description, { size: "lg" }),
          ],
          [image(photo("1515187029135-18ee286d815b"))],
        ),
      ]),
      section(
        [
          heading("Programme", "label", "center"),
          heading("What to expect", "h2", "center"),
          text("Three good reasons to spend the day with us.", {
            align: "center",
          }),
          columns(
            [
              card("#ffffff", [
                image(photo("1505373877841-8d25f7d46678")),
                heading("Talks", "h3"),
                text("Hear from people doing the work."),
              ]),
            ],
            [
              card("#ffffff", [
                image(photo("1531482615713-2afd69097998")),
                heading("Workshops", "h3"),
                text("Learn by building, in small groups."),
              ]),
            ],
            [
              card("#ffffff", [
                image(photo("1528605248644-14dd04022da1")),
                heading("People", "h3"),
                text("Meet others who care about the same things."),
              ]),
            ],
          ),
        ],
        { background: "#f1f5f9" },
      ),
      section(
        [
          heading("Schedule", "label"),
          heading("The day at a glance", "h2"),
          card(
            "",
            [
              heading("10:00 AM", "h3"),
              text("Doors open and welcome"),
              separator(),
              heading("11:00 AM", "h3"),
              text("Opening keynote"),
              separator(),
              heading("2:00 PM", "h3"),
              text("Workshops"),
              separator(),
              heading("4:30 PM", "h3"),
              text("Closing words"),
            ],
            "#e2e8f0",
          ),
        ],
        { padding: "md", width: "normal" },
      ),
      section(
        [
          columns(
            [
              heading("Venue", "label"),
              heading("When and where", "h2"),
              block("EventDetails", { align: "left" }),
            ],
            [
              heading("Contact", "label"),
              heading("Questions?", "h2"),
              block("ContactInfo", { align: "left" }),
            ],
          ),
        ],
        { background: "#eff6ff", border: "#dbeafe", padding: "md" },
      ),
      section(
        [
          heading("Ready to join us?", "h2", "center"),
          text("Registration is free and seats are limited.", {
            align: "center",
          }),
          button("Register now", "center"),
        ],
        { width: "normal" },
      ),
    ],
  },
  {
    name: "Bold",
    description: "Festival with speakers.",
    theme: {
      background: "#0b0b14",
      text: "#f8fafc",
      accentColor: "#e11d74",
      font: "sans",
    },
    blocks: (event) => {
      const stat = (value: string, label: string) => [
        card("#1a1a2e", [
          heading(value, "h1", "center"),
          text(label, { align: "center" }),
        ]),
      ];
      const speaker = (id: string, name: string, role: string) => [
        card(
          "#13131f",
          [
            block("Image", {
              source: "banner",
              url: photo(id),
              shape: "circle",
              size: "sm",
            }),
            heading(name, "h3", "center"),
            text(role, { align: "center", size: "sm" }),
          ],
          "#2a2a40",
        ),
      ];

      return [
        header(event, "centered", photo("1762968274962-20c12e6e8ecd")),
        section([
          columns(
            stat("40+", "Talks"),
            stat("12", "Workshops"),
            stat("1", "Big hackathon"),
          ),
        ]),
        section(
          [
            columns(
              [
                heading("About", "label"),
                heading("Why you should come", "h2"),
                text(event.description, { size: "lg" }),
                button("Get your ticket"),
              ],
              [image(photo("1522071820081-009f0129c71c"))],
            ),
          ],
          { background: "#13131f" },
        ),
        section([
          heading("Speakers", "label", "center"),
          heading("Who you will hear from", "h2", "center"),
          columns(
            speaker(
              "1507003211169-0a1dd7228f2d",
              "Arjun Rao",
              "Founder, Stackwise",
            ),
            speaker(
              "1494790108377-be9c29b29330",
              "Maya Fernandes",
              "Design lead, Orbit",
            ),
            speaker(
              "1500648767791-00dcc994a43e",
              "Daniel Kim",
              "Engineer, Northwind",
            ),
          ),
        ]),
        section(
          [
            heading("Don't miss it", "h1", "center"),
            block("EventDetails", { align: "center" }),
            button("Register now", "center"),
          ],
          { background: "#2a0f1f", border: "#e11d74", width: "normal" },
        ),
      ];
    },
  },
  {
    name: "Minimal",
    description: "Simple meetup page.",
    theme: {
      background: "#f7f3ea",
      text: "#1c1917",
      accentColor: "#15803d",
      font: "serif",
    },
    blocks: (event) => [
      header(event, "plain"),
      section(
        [
          image(photo("1517048676732-d65bc937f952")),
          text(event.description, { size: "lg", muted: "no" }),
          separator(),
          heading("Agenda", "label"),
          text(
            "6:00 PM  Doors open, snacks and hellos\n6:30 PM  Two short talks\n7:30 PM  Open chat",
          ),
          separator(),
          heading("Hosted by", "label"),
          block("ContactInfo", { align: "left" }),
          block("Spacer", { size: "sm" }),
          button("Save my spot"),
        ],
        { padding: "sm", width: "narrow" },
      ),
    ],
  },
];

// The templates as pages for this event, ready to pick and edit.
export function templatePages(event: OrgEvent) {
  return TEMPLATES.map(({ name, description, theme, blocks }) => ({
    name,
    description,
    content: { root: { props: theme }, content: blocks(event) },
  }));
}

// "Create your own" starts with only the header, so there is always a way
// to register.
export function blankPage(event: OrgEvent): LandingPage {
  return {
    root: { props: DEFAULT_THEME },
    content: [header(event, "banner")],
  };
}
