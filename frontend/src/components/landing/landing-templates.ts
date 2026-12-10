import type { WithSlotProps } from "@puckeditor/core";
import { format } from "date-fns";
import { registerButton } from "@/components/landing/blocks/content/button";
import { emptyColumnProps } from "@/components/landing/blocks/layout/column";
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
type SectionStyle = Partial<Omit<LandingBlocks["Section"], "content">>;
type ColumnStyle = Partial<Omit<LandingBlocks["Column"], "content">>;

// Full width, unlike a Section added by hand.
const section = (content: Content, style: SectionStyle = {}) =>
  block("Section", {
    background: "",
    border: "",
    padding: "md",
    width: "full",
    ...style,
    content,
  });

const grid = (columns: LandingBlocks["Grid"]["columns"], ...content: Content) =>
  block("Grid", { columns, gap: "sm", content });

const column = (content: Content, style: ColumnStyle = {}) =>
  block("Column", { ...emptyColumnProps, ...style, content });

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

const button = (
  label: string,
  { align = "left", width = "auto" }: Partial<LandingBlocks["Button"]> = {},
) => block("Button", { ...registerButton, label, align, width });

// Sample photos from Unsplash (free to use under the Unsplash license).
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`;

// The event's own banner, or a sample photo when it has none.
const cover = (
  event: OrgEvent,
  photoId: string,
  { size = "full", shape = "tile" }: Partial<LandingBlocks["Image"]> = {},
) =>
  block("Image", {
    source: "banner",
    url: event.bannerUrl ? "" : unsplash(photoId),
    shape,
    size,
  });

const details = ({
  align = "left",
  style = "list",
}: Partial<LandingBlocks["EventDetails"]> = {}) =>
  block("EventDetails", { align, style });

const contact = (align: Align = "left") => block("ContactInfo", { align });

const separator = () => block("Separator", {});

const divider = (title: string) => [text(title, { size: "sm" }), separator()];

const when = (event: OrgEvent) => format(event.startsAt, "EEEE, d MMMM");
const place = (event: OrgEvent) =>
  event.mode === "ONLINE" ? "Online" : event.location;

const topic = (title: string, body: string, align: Align = "left") => [
  heading(title, "h3", align),
  text(body, { align }),
];

// The sections the brief asks for (About, Schedule, Speakers, Sponsors,
// Venue, FAQs, Contact). Every template has all of them, in its own style.

// Sample sessions, spread over the event's own start and end time.
const SESSIONS: [share: number, session: string][] = [
  [0, "Doors open and welcome"],
  [0.2, "Opening talk"],
  [0.45, "Panel: building small, shipping fast"],
  [0.75, "Open floor, food and networking"],
];
const QUARTER_HOUR = 15 * 60 * 1000;

const schedule = (event: OrgEvent, card: ColumnStyle) => {
  const start = new Date(event.startsAt).getTime();
  const length = new Date(event.endsAt).getTime() - start;
  const at = (share: number) =>
    Math.round((start + share * length) / QUARTER_HOUR) * QUARTER_HOUR;

  const sessions = SESSIONS.map(([share, session]) => [
    heading(format(at(share), "h:mm a"), "label"),
    text(session, { muted: "no" }),
  ]);
  // A line between sessions.
  const content = sessions.flatMap((blocks, index) =>
    index === 0 ? blocks : [separator(), ...blocks],
  );
  return column(content, card);
};

const SPEAKERS = [
  ["1494790108377-be9c29b29330", "Maya Fernandes", "Design lead, Orbit"],
  ["1507003211169-0a1dd7228f2d", "Arjun Rao", "Founder, Stackwise"],
  ["1438761681033-6461ffad8d80", "Priya Nair", "Engineer, Northwind"],
] as const;

const speakers = (card: ColumnStyle) =>
  grid(
    "3",
    ...SPEAKERS.map(([photo, name, role]) =>
      column(
        [
          block("Image", {
            source: "banner",
            url: unsplash(photo),
            shape: "circle",
            size: "sm",
          }),
          heading(name, "h3", "center"),
          text(role, { size: "sm", align: "center" }),
        ],
        card,
      ),
    ),
  );

const SPONSORS = ["Northwind", "Stackwise", "Orbit Labs", "Bluefin"];

const sponsors = (
  card: ColumnStyle,
  columns: LandingBlocks["Grid"]["columns"] = "4",
) =>
  grid(
    columns,
    ...SPONSORS.map((name) => column([heading(name, "h3", "center")], card)),
  );

const venue = (event: OrgEvent, align: Align = "left") =>
  topic(
    place(event),
    event.mode === "ONLINE"
      ? "The joining link comes with your confirmation email."
      : "Directions and parking details come with your confirmation email.",
    align,
  );

const faqs = (align: Align = "left") => [
  ...topic(
    "Is it free?",
    "Yes. Registration is free, and so are the food and drinks.",
    align,
  ),
  ...topic(
    "Can I bring a friend?",
    "Of course. Ask them to register too, so we know how many people to expect.",
    align,
  ),
  ...topic(
    "What if I can't make it?",
    "Reply to your confirmation email, so someone else can take your seat.",
    align,
  ),
];

function spotlight(event: OrgEvent): Content {
  const card = {
    background: "#2e3035",
    border: "#3a3d42",
    padding: "sm",
  } as const;

  return [
    section([
      grid(
        "3",
        column(
          [
            cover(event, "1540575467063-178a50c2df87"),
            ...divider("Contact"),
            contact(),
          ],
          { sticky: "yes" },
        ),
        column(
          [
            heading(`Community event · ${place(event)}`, "label"),
            heading(event.name, "h1"),
            details({ style: "tiles" }),
            column(
              [
                column([text("Registration", { size: "sm" })], {
                  background: "#383a3f",
                  padding: "sm",
                }),
                column(
                  [
                    heading("Free to join", "h3"),
                    text("Welcome! To join the event, please register below."),
                    button("Register", { width: "full" }),
                  ],
                  { padding: "sm" },
                ),
              ],
              card,
            ),
            ...divider("About the event"),
            heading("A few hours with people who build", "h2"),
            text(event.description, { size: "lg", muted: "no" }),
            ...topic(
              "Who it's for",
              "Anyone curious about the topic, from students to people with years in the field. Most people come alone and leave with a few new contacts.",
            ),
            ...divider("Schedule"),
            schedule(event, card),
            ...divider("Speakers"),
            speakers(card),
            ...divider("Sponsors"),
            sponsors(card),
            ...divider("Venue"),
            ...venue(event),
            ...divider("FAQs"),
            ...faqs(),
          ],
          { span: "2", padding: "sm" },
        ),
      ),
    ]),
  ];
}

function split(event: OrgEvent): Content {
  const card = {
    background: "#fffdf8",
    border: "#e7dfd2",
    padding: "md",
  } as const;
  const title = (value: string) => heading(value, "label");

  return [
    section([
      grid(
        "3",
        column(
          [
            cover(event, "1511578314322-379afb476865"),
            text(`Hosted by ${event.organizerName}`, { size: "sm" }),
          ],
          { sticky: "yes" },
        ),
        column(
          [
            heading(`${when(event)} · ${place(event)}`, "label"),
            heading(event.name, "h1"),
            text("Short talks, good conversations and people worth meeting.", {
              size: "lg",
            }),
            column(
              [
                details(),
                text("Free to attend. Signing up takes a minute.", {
                  size: "sm",
                }),
                button("Register"),
              ],
              card,
            ),
            title("About the event"),
            text(event.description, { muted: "no" }),
            ...topic(
              "What to expect",
              "A relaxed evening built around a few short talks. Each speaker shares one idea they care about, then we open the floor.",
            ),
            title("Schedule"),
            schedule(event, card),
            title("Speakers"),
            speakers(card),
            title("Sponsors"),
            sponsors(card),
            title("Venue"),
            ...venue(event),
            title("FAQs"),
            ...faqs(),
            title("Contact"),
            contact(),
          ],
          { span: "2", padding: "sm" },
        ),
      ),
    ]),
  ];
}

function bento(event: OrgEvent): Content {
  const tile = {
    background: "#16241c",
    border: "#22352a",
    padding: "md",
  } as const;
  const wideTile = { ...tile, span: "2" } as const;
  const title = (value: string) => text(value, { size: "sm" });

  return [
    section([
      grid(
        "4",
        column(
          [
            heading("You're invited", "label"),
            heading(event.name, "h1"),
            text(
              "One evening, one room, and the people building what's next.",
              { size: "lg" },
            ),
            button("Save my spot"),
          ],
          { ...wideTile, rows: "2", padding: "lg" },
        ),
        column(
          [cover(event, "1540575467063-178a50c2df87", { shape: "rounded" })],
          { span: "2", rows: "2" },
        ),
        column([title("Venue"), details({ style: "tiles" })], wideTile),
        column(
          [title("About the event"), text(event.description, { muted: "no" })],
          wideTile,
        ),
        column([title("Schedule"), schedule(event, {})], wideTile),
        column([title("Sponsors"), sponsors(tile, "2")], wideTile),
        column([title("Speakers"), speakers({})], { ...tile, span: "full" }),
        column([title("FAQs"), ...faqs()], wideTile),
        column([title("Contact"), contact()], wideTile),
      ),
    ]),
  ];
}

function invite(event: OrgEvent): Content {
  const card = {
    background: "#ffffff",
    border: "#ead8d2",
    padding: "md",
  } as const;
  const title = (value: string) => heading(value, "h2", "center");

  return [
    section(
      [
        column(
          [
            cover(event, "1528605248644-14dd04022da1", { size: "md" }),
            heading(when(event), "label", "center"),
            heading(event.name, "h1", "center"),
            text("An evening of good food, short talks and new friends.", {
              size: "lg",
              align: "center",
            }),
            details({ align: "center" }),
            button("I'm coming", { align: "center" }),
          ],
          { ...card, padding: "lg" },
        ),
        title("About the event"),
        text(event.description, { align: "center", muted: "no" }),
        text(
          "We gather around one long table. Between courses, three people from our community each tell a short story, then there's dessert and plenty of time to talk.",
          { align: "center" },
        ),
        title("Schedule"),
        schedule(event, card),
        title("Speakers"),
        speakers(card),
        title("Sponsors"),
        sponsors(card, "2"),
        title("Venue"),
        ...venue(event, "center"),
        title("FAQs"),
        ...faqs("center"),
        title("Contact"),
        contact("center"),
      ],
      { width: "narrow" },
    ),
  ];
}

export const DEFAULT_THEME: LandingRoot = {
  background: "#fbfaf8",
  text: "#1c1917",
  accentColor: "#0f766e",
  font: "sans",
};

interface Template {
  name: string;
  description: string;
  theme: LandingRoot;
  blocks: (event: OrgEvent) => Content;
}

const TEMPLATES: Template[] = [
  {
    name: "Spotlight",
    description: "Dark and calm, like a Luma page.",
    theme: {
      background: "#26282c",
      text: "#f4f4f5",
      accentColor: "#ffffff",
      font: "sans",
    },
    blocks: spotlight,
  },
  {
    name: "Split",
    description: "Photo on the left, details on the right.",
    theme: {
      background: "#f4efe6",
      text: "#1c1a17",
      accentColor: "#e4572e",
      font: "sans",
    },
    blocks: split,
  },
  {
    name: "Bento",
    description: "Every detail in its own tile.",
    theme: {
      background: "#0e1a14",
      text: "#f3f7f2",
      accentColor: "#c6f432",
      font: "sans",
    },
    blocks: bento,
  },
  {
    name: "Invite",
    description: "One centred card, like an invitation.",
    theme: {
      background: "#f2e8e4",
      text: "#2b1d1a",
      accentColor: "#1f6f5c",
      font: "serif",
    },
    blocks: invite,
  },
];

export function templatePages(event: OrgEvent) {
  return TEMPLATES.map(({ name, description, theme, blocks }) => ({
    name,
    description,
    content: { root: { props: theme }, content: blocks(event) },
  }));
}

// "Create your own" starts with a title, the date and place, and a register
// button, so there is always a way to register.
export function blankPage(event: OrgEvent): LandingPage {
  return {
    root: { props: DEFAULT_THEME },
    content: [
      section([heading(event.name, "h1"), details(), button("Register")], {
        width: "normal",
      }),
    ],
  };
}
