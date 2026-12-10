"use client";

import { useRouter } from "next/navigation";
import { BuilderHeader } from "@/components/landing/builder-header";
import { EventSite } from "@/components/landing/event-site";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { usePages } from "@/hooks/use-pages";

export function EventPreview() {
  const router = useRouter();
  const { data: event } = useCurrentEvent();
  const { data: pages } = usePages();

  if (!event || !pages) {
    return <Skeleton className="h-svh rounded-none" />;
  }
  const page = pages.find((saved) => saved.id === event.currentPageId);

  return (
    <div className="flex h-svh flex-col">
      <BuilderHeader onBack={() => router.push(`/events/${event.id}`)}>
        <p className="text-sm font-medium">Preview</p>
        <p className="truncate text-sm text-muted-foreground">
          This is how people will see your event.
        </p>
      </BuilderHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {page ? (
          <EventSite
            event={event}
            content={page.content}
            registerHref={`/events/${event.id}/preview/register`}
          />
        ) : (
          <p className="p-6 text-sm text-muted-foreground">
            Save a landing page to preview your event.
          </p>
        )}
      </div>
    </div>
  );
}
