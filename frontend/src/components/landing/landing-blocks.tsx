import { format } from "date-fns";
import {
  CalendarIcon,
  ClockIcon,
  ImageIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  UserIcon,
  VideoIcon,
} from "lucide-react";
import Image from "next/image";
import { formatTimeRange } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";
import type { Align, LandingBlocks, LandingRoot, Size } from "@/types/landing";

const TEXT_ALIGN: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const JUSTIFY: Record<Align, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

const ALIGN_ITEMS: Record<Align, string> = {
  left: "items-start",
  center: "items-center",
  right: "items-end",
};

const FONTS: Record<LandingRoot["font"], string> = {
  sans: "font-sans",
  serif: "font-serif",
  mono: "font-mono",
};

// The page frame: the page's own colours and font, so a landing page never
// takes the app's theme. Blocks read the colours through CSS variables.
export function LandingShell({
  root,
  children,
}: {
  root: LandingRoot;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "@container min-h-full bg-(--page-bg) text-(--page-text)",
        FONTS[root.font],
      )}
      style={
        {
          "--page-bg": root.background,
          "--page-text": root.text,
          "--accent": root.accentColor,
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}

const PADDING: Record<Size, string> = { sm: "py-6", md: "py-12", lg: "py-20" };

const WIDTHS: Record<LandingBlocks["Section"]["width"], string> = {
  narrow: "max-w-xl",
  normal: "max-w-3xl",
  wide: "max-w-5xl",
};

// A full-width band (the background) with the blocks in a centered column.
export function SectionBlock({
  background,
  border,
  padding,
  width,
  children,
}: Omit<LandingBlocks["Section"], "content"> & { children: React.ReactNode }) {
  return (
    <section
      className={cn(PADDING[padding], border && "border-y")}
      style={{ backgroundColor: background, borderColor: border }}
    >
      <div className={cn("mx-auto px-6", WIDTHS[width])}>{children}</div>
    </section>
  );
}

const CARD_PADDING: Record<Size, string> = { sm: "p-4", md: "p-6", lg: "p-10" };

export function CardBlock({
  background,
  border,
  padding,
  children,
}: Omit<LandingBlocks["Card"], "content"> & { children: React.ReactNode }) {
  return (
    <div
      className={cn("rounded-2xl", CARD_PADDING[padding], border && "border")}
      style={{ backgroundColor: background, borderColor: border }}
    >
      {children}
    </div>
  );
}

const HEADINGS = {
  label: "text-xs font-semibold tracking-widest text-(--accent) uppercase",
  h1: "text-4xl font-bold tracking-tight @md:text-5xl",
  h2: "text-3xl font-semibold tracking-tight",
  h3: "text-xl font-semibold",
};

export function HeadingBlock({ text, level, align }: LandingBlocks["Heading"]) {
  // A label is the small line above a heading, so it is not a heading tag.
  const Tag = level === "label" ? "p" : level;
  return <Tag className={cn(HEADINGS[level], TEXT_ALIGN[align])}>{text}</Tag>;
}

const TEXT_SIZES: Record<Size, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function TextBlock({ text, size, muted, align }: LandingBlocks["Text"]) {
  return (
    <p
      className={cn(
        "whitespace-pre-line",
        TEXT_SIZES[size],
        TEXT_ALIGN[align],
        muted === "yes" && "opacity-70",
      )}
    >
      {text}
    </p>
  );
}

const BUTTONS: Record<LandingBlocks["Button"]["variant"], string> = {
  solid: "bg-(--accent) text-white",
  outline: "border border-current",
};

export function ButtonBlock({
  label,
  link,
  url,
  variant,
  align,
}: LandingBlocks["Button"]) {
  // Only https links leave the page; anything else points at registration.
  const href = link === "url" && url.startsWith("https://") ? url : "#register";

  return (
    <div className={cn("flex", JUSTIFY[align])}>
      <a
        href={href}
        className={cn(
          "rounded-lg px-5 py-2.5 text-sm font-medium",
          BUTTONS[variant],
        )}
      >
        {label}
      </a>
    </div>
  );
}

const IMAGE_SIZES = { sm: "w-32", md: "w-72", full: "w-full" };
const IMAGE_SHAPES = {
  rounded: "aspect-video rounded-2xl",
  square: "aspect-video",
  circle: "aspect-square rounded-full",
};

// `source` is "banner", "logo" or "photo-<n>", one of the event's images.
function imageUrl(event: OrgEvent, source: string) {
  if (source === "banner") {
    return event.bannerUrl;
  }
  if (source === "logo") {
    return event.logoUrl;
  }
  return event.gallery[Number(source.replace("photo-", ""))]?.url ?? null;
}

export function ImageBlock({
  event,
  source,
  url,
  shape,
  size,
}: LandingBlocks["Image"] & { event: OrgEvent }) {
  // An image link, when given, is used instead of the event's image.
  const src = url || imageUrl(event, source);

  return (
    <div
      className={cn(
        "relative mx-auto flex max-w-full items-center justify-center overflow-hidden bg-current/10",
        IMAGE_SIZES[size],
        IMAGE_SHAPES[shape],
      )}
    >
      {src ? (
        <Image src={src} alt="" fill unoptimized className="object-cover" />
      ) : (
        <ImageIcon className="size-6" />
      )}
    </div>
  );
}

const SPACERS: Record<Size, string> = { sm: "h-4", md: "h-10", lg: "h-20" };

export function SpacerBlock({ size }: LandingBlocks["Spacer"]) {
  return <div className={SPACERS[size]} />;
}

export function SeparatorBlock() {
  return <hr className="border-current/15" />;
}

type HeaderProps = LandingBlocks["EventHeader"] & { event: OrgEvent };

// The top of the page in one of three styles, filled from the event. An empty
// heading shows the event's name.
export function EventHeaderBlock(props: HeaderProps) {
  const Header = HEADERS[props.style];
  return <Header {...props} heading={props.heading || props.event.name} />;
}

function BannerHeader({ event, heading, tagline, url }: HeaderProps) {
  return (
    <header>
      <div className="relative aspect-3/1 w-full bg-(--accent)">
        <Banner url={url || event.bannerUrl} />
      </div>
      <div className="mx-auto flex max-w-3xl flex-col items-start gap-4 px-6 pt-6 pb-10">
        {event.logoUrl && (
          <Logo
            url={event.logoUrl}
            className="-mt-16 size-20 rounded-xl border-4 border-(--page-bg)"
          />
        )}
        <h1 className="text-3xl font-semibold tracking-tight @md:text-4xl">
          {heading}
        </h1>
        {tagline && <p className="text-lg opacity-70">{tagline}</p>}
        <EventFacts event={event} className="opacity-70" />
        <ButtonBlock {...registerButton} />
      </div>
    </header>
  );
}

function CenteredHeader({ event, heading, tagline, url }: HeaderProps) {
  return (
    <header className="relative flex min-h-112 items-end overflow-hidden bg-(--accent) text-white">
      <Banner url={url || event.bannerUrl} />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/30 to-transparent" />
      <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-6 py-12 text-center">
        {event.logoUrl && (
          <Logo url={event.logoUrl} className="size-16 rounded-2xl" />
        )}
        <h1 className="text-4xl font-bold tracking-tight @md:text-6xl">
          {heading}
        </h1>
        {tagline && <p className="text-lg opacity-80">{tagline}</p>}
        <EventFacts event={event} className="justify-center opacity-80" />
        <ButtonBlock {...registerButton} align="center" />
      </div>
    </header>
  );
}

function PlainHeader({ event, heading, tagline }: HeaderProps) {
  return (
    <header className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 pt-16 pb-8">
      {event.logoUrl && (
        <Logo url={event.logoUrl} className="size-12 rounded-lg" />
      )}
      <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
      {tagline && <p className="opacity-70">{tagline}</p>}
      <EventFacts event={event} className="flex-col opacity-70" />
      <ButtonBlock {...registerButton} />
    </header>
  );
}

const HEADERS = {
  banner: BannerHeader,
  centered: CenteredHeader,
  plain: PlainHeader,
};

const registerButton: LandingBlocks["Button"] = {
  label: "Register",
  link: "register",
  url: "",
  variant: "solid",
  align: "left",
};

export function EventDetailsBlock({
  event,
  align,
}: LandingBlocks["EventDetails"] & { event: OrgEvent }) {
  return (
    <EventFacts event={event} className={cn("flex-col", ALIGN_ITEMS[align])} />
  );
}

export function ContactInfoBlock({
  event,
  align,
}: LandingBlocks["ContactInfo"] & { event: OrgEvent }) {
  return (
    <ul className={cn("flex flex-col gap-2 text-sm", ALIGN_ITEMS[align])}>
      <Detail icon={UserIcon}>{event.organizerName}</Detail>
      <Detail icon={MailIcon}>{event.contactEmail}</Detail>
      <Detail icon={PhoneIcon}>{event.contactPhone}</Detail>
    </ul>
  );
}

export function PhotoGalleryBlock({
  event,
  columns,
}: LandingBlocks["PhotoGallery"] & { event: OrgEvent }) {
  if (event.gallery.length === 0) {
    return (
      <p className="text-sm opacity-70">
        Add photos in the event details to show them here.
      </p>
    );
  }
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3",
        columns === "3" && "@md:grid-cols-3",
      )}
    >
      {event.gallery.map((photo) => (
        <div
          key={photo.key}
          className="relative aspect-square overflow-hidden rounded-xl"
        >
          <Image
            src={photo.url}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

function Banner({ url }: { url: string | null }) {
  if (!url) {
    return null;
  }
  return <Image src={url} alt="" fill unoptimized className="object-cover" />;
}

function Logo({ url, className }: { url: string; className: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-current/10", className)}>
      <Image src={url} alt="" fill unoptimized className="object-cover" />
    </div>
  );
}

function EventFacts({
  event,
  className,
}: {
  event: OrgEvent;
  className: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2 text-sm", className)}>
      <Detail icon={CalendarIcon}>
        {format(event.startsAt, "EEEE, d MMMM yyyy")}
      </Detail>
      <Detail icon={ClockIcon}>
        {formatTimeRange(event.startsAt, event.endsAt)}
      </Detail>
      <Detail icon={event.mode === "ONLINE" ? VideoIcon : MapPinIcon}>
        {event.mode === "ONLINE" ? "Online" : event.location}
      </Detail>
    </ul>
  );
}

function Detail({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 shrink-0" />
      {children}
    </li>
  );
}
