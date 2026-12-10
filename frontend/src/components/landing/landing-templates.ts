import type { WithSlotProps } from "@puckeditor/core";
import { format } from "date-fns";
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
type Style<Type extends "Column" | "Section"> = Partial<
  Omit<LandingBlocks[Type], "content">
>;

const section = (content: Content, style: Style<"Section"> = {}) =>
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

const column = (content: Content, style: Style<"Column"> = {}) =>
  block("Column", {
    background: "",
    border: "",
    padding: "none",
    span: "1",
    rows: "1",
    sticky: "no",
    ...style,
    content,
  });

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
) =>
  block("Button", {
    label,
    link: "register",
    url: "",
    variant: "solid",
    align,
    width,
  });

// The event's own banner, or a sample photo from Unsplash (free to use under
// the Unsplash license) when it has none.
const cover = (
  event: OrgEvent,
  photoId: string,
  { size = "full", shape = "tile" }: Partial<LandingBlocks["Image"]> = {},
) =>
  block("Image", {
    source: "banner",
    url: event.bannerUrl
      ? ""
      : `https://images.unsplash.com/photo-${photoId}?w=1200&q=80&auto=format&fit=crop`,
    shape,
    size,
  });

const details = ({
  align = "left",
  style = "list",
}: Partial<LandingBlocks["EventDetails"]> = {}) =>
  block("EventDetails", { align, style });

const separator = () => block("Separator", {});

const divider = (title: string) => [text(title, { size: "sm" }), separator()];

const when = (event: OrgEvent) => format(event.startsAt, "EEEE, d MMMM");
const place = (event: OrgEvent) =>
  event.mode === "ONLINE" ? "Online" : event.location;

const topic = (title: string, body: string, align: Align = "left") => [
  heading(title, "h3", align),
  text(body, { align }),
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
            ...divider("Hosted by"),
            block("ContactInfo", { align: "left" }),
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
            ...divider("About event"),
            heading("A few hours with people who build", "h2"),
            text(event.description, { size: "lg", muted: "no" }),
            heading("What to expect", "h3"),
            text(
              "Short talks from people doing the work.\nTime to meet everyone in the room.\nFood and drinks to finish.",
            ),
            ...topic(
              "Who it's for",
              "Anyone curious about the topic, from students to people with years in the field. You don't need to know anyone. Most people come alone and leave with a few new contacts.",
            ),
            ...topic(
              "How the time is spent",
              "We start with a short welcome, then two or three talks of about fifteen minutes each. After that the room opens up for questions, demos and conversation over food.",
            ),
            ...divider("Good to know"),
            ...topic(
              "Do I need to bring anything?",
              "Just yourself. If you want to show something you've built, bring a laptop and tell us when you arrive.",
            ),
            ...topic(
              "Will there be food?",
              "Yes. Snacks and drinks are served throughout, with vegetarian options.",
            ),
            ...topic(
              "Can I bring a friend?",
              "Of course. Ask them to register too, so we know how many people to expect.",
            ),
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
            heading("About", "label"),
            text(event.description, { muted: "no" }),
            ...topic(
              "What to expect",
              "A relaxed evening built around a few short talks. Each speaker shares one idea they care about, then we open the floor. There's no stage show, just people talking about real work.",
            ),
            ...topic(
              "Who should come",
              "People who like learning from others: makers, students, founders and the simply curious. Come on your own or with your team.",
            ),
            ...topic(
              "How the evening runs",
              "Arrive and grab a drink.\nShort talks, about fifteen minutes each.\nQuestions and open conversation.\nFood, and time to meet everyone.",
            ),
            heading("Questions", "label"),
            ...topic(
              "Is it really free?",
              "Yes. Registration is free, and so are the food and drinks.",
            ),
            ...topic(
              "What if I can't make it?",
              "Let us know by replying to your confirmation email, so someone else can take your seat.",
            ),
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
              {
                size: "lg",
              },
            ),
            button("Save my spot"),
          ],
          { ...tile, span: "2", rows: "2", padding: "lg" },
        ),
        column(
          [cover(event, "1540575467063-178a50c2df87", { shape: "rounded" })],
          {
            span: "2",
            rows: "2",
          },
        ),
        column(
          [text("When and where", { size: "sm" }), details({ style: "tiles" })],
          { ...tile, span: "2" },
        ),
        column(
          [
            text("About", { size: "sm" }),
            text(event.description, { muted: "no" }),
            text(`Hosted by ${event.organizerName}`, { size: "sm" }),
          ],
          { ...tile, span: "2" },
        ),
        column(
          [
            text("The programme", { size: "sm" }),
            ...topic(
              "Talks that get to the point",
              "Three speakers, fifteen minutes each, on what they're building and what they learned doing it.",
            ),
            ...topic(
              "Open floor",
              "Questions, quick demos and conversation. Bring something to show if you like.",
            ),
          ],
          { ...tile, span: "2" },
        ),
        column(
          [
            text("Good to know", { size: "sm" }),
            ...topic(
              "Who is it for?",
              "Builders, students and anyone curious. No experience needed, and most people come alone.",
            ),
            ...topic(
              "What does it cost?",
              "Nothing. Entry, food and drinks are free. Registration helps us plan.",
            ),
          ],
          { ...tile, span: "2" },
        ),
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
            separator(),
            text(event.description, { align: "center" }),
            text(`Hosted by ${event.organizerName}`, {
              size: "sm",
              align: "center",
            }),
          ],
          { ...card, padding: "lg" },
        ),
        heading("The evening", "h2", "center"),
        text(
          "We gather around one long table. Between courses, three people from our community each tell a short story about something that changed the way they work or live. Then there's dessert, and plenty of time to talk.",
          { align: "center" },
        ),
        ...topic(
          "Who's coming",
          "Neighbours, old friends and people we haven't met yet. Everyone is welcome, and our hosts will make sure you're introduced.",
          "center",
        ),
        ...topic(
          "What to wear",
          "Whatever you're comfortable in. Most people come in smart casual.",
          "center",
        ),
        ...topic(
          "Food",
          "A shared menu with vegetarian and vegan dishes. Tell us about any allergies when you register.",
          "center",
        ),
        ...topic(
          "Getting there",
          "The address is on your confirmation email. Please arrive a few minutes early so we can start together.",
          "center",
        ),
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
