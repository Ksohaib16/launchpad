import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { PublicRegister } from "@/components/registration/public-register";
import { eventPath, getPublicEvent } from "@/lib/public-events";

export async function generateMetadata({
  params,
}: PageProps<"/event/[org]/[slug]/register">): Promise<Metadata> {
  "use cache";
  cacheLife("minutes");
  const { org, slug } = await params;
  const event = await getPublicEvent(org, slug);
  return { title: event ? `Register for ${event.name}` : "Event not found" };
}

export default async function PublicRegisterPage({
  params,
}: PageProps<"/event/[org]/[slug]/register">) {
  const { org, slug } = await params;
  const event = await getPublicEvent(org, slug);
  if (!event) {
    notFound();
  }
  return <PublicRegister event={event} eventHref={eventPath(org, slug)} />;
}
