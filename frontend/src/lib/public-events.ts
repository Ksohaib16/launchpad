import type { PublicEvent } from "@/types/event";

// The public link of an event: /event/<organization>/<event>.
export const eventPath = (organization: string, slug: string) =>
  `/event/${organization}/${slug}`;

export const publicEventApiPath = (organization: string, slug: string) =>
  `/public/events/${encodeURIComponent(organization)}/${encodeURIComponent(slug)}`;

// A published event, fetched on the server for its public pages. Not cached,
// so seats left are always current. Null when there's no such event.
export async function getPublicEvent(
  organization: string,
  slug: string,
): Promise<PublicEvent | null> {
  const response = await fetch(
    `${process.env.API_URL}${publicEventApiPath(organization, slug)}`,
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error("Couldn't load this event. Try again.");
  }
  return response.json();
}
