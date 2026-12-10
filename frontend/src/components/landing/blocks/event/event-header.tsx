import type { ComponentConfig } from "@puckeditor/core";
import Image from "next/image";
import {
  ButtonLink,
  registerButton,
} from "@/components/landing/blocks/content/button";
import { EventFacts } from "@/components/landing/blocks/event-info";
import { eventOf, registerHrefOf } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";
import type { LandingBlocks } from "@/types/landing";

type HeaderProps = LandingBlocks["EventHeader"] & {
  event: OrgEvent;
  registerHref: string;
};

export const EventHeader: ComponentConfig<LandingBlocks["EventHeader"]> = {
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
    url: { type: "text", label: "Background image link (https://…)" },
  },
  defaultProps: { style: "banner", heading: "", tagline: "", url: "" },
  render: ({ puck, ...props }) => {
    const event = eventOf(puck);
    const Header = HEADERS[props.style];
    return (
      <Header
        {...props}
        heading={props.heading || event.name}
        event={event}
        registerHref={registerHrefOf(puck)}
      />
    );
  },
};

function BannerHeader({
  event,
  heading,
  tagline,
  url,
  registerHref,
}: HeaderProps) {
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
        <ButtonLink {...registerButton} registerHref={registerHref} />
      </div>
    </header>
  );
}

function CenteredHeader({
  event,
  heading,
  tagline,
  url,
  registerHref,
}: HeaderProps) {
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
        <ButtonLink
          {...registerButton}
          align="center"
          registerHref={registerHref}
        />
      </div>
    </header>
  );
}

function PlainHeader({ event, heading, tagline, registerHref }: HeaderProps) {
  return (
    <header className="mx-auto flex max-w-xl flex-col items-start gap-4 px-6 pt-16 pb-8">
      {event.logoUrl && (
        <Logo url={event.logoUrl} className="size-12 rounded-lg" />
      )}
      <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
      {tagline && <p className="opacity-70">{tagline}</p>}
      <EventFacts event={event} className="flex-col opacity-70" />
      <ButtonLink {...registerButton} registerHref={registerHref} />
    </header>
  );
}

const HEADERS = {
  banner: BannerHeader,
  centered: CenteredHeader,
  plain: PlainHeader,
};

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
