import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { EventSite } from "@/components/landing/event-site";
import { eventPath, getPublicEvent } from "@/lib/public-events";

export async function generateMetadata({
  params,
}: PageProps<"/event/[org]/[slug]">): Promise<Metadata> {
  // The title only changes when the event is renamed, so it can be cached
  // for a few minutes; the page itself is always fresh.
  "use cache";
  cacheLife("minutes");
  const { org, slug } = await params;
  const event = await getPublicEvent(org, slug);
  return event
    ? { title: event.name, description: event.description }
    : { title: "Event not found" };
}

// The event's public page. Anyone can open it; drafts and unknown links
// show the 404 page.
export default async function PublicEventPage({
  params,
}: PageProps<"/event/[org]/[slug]">) {
  const { org, slug } = await params;
  const event = await getPublicEvent(org, slug);
  if (!event) {
    notFound();
  }
  return (
    <EventSite
      event={event}
      content={event.page}
      registerHref={`${eventPath(org, slug)}/register`}
    />
  );
}
