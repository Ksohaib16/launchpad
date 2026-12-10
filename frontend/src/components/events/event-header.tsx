"use client";

import { format } from "date-fns";
import { EyeIcon } from "lucide-react";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import { EventActions } from "@/components/events/event-actions";
import { PublishButton } from "@/components/events/publish-button";
import { StatusPill } from "@/components/events/status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { formatTimeRange } from "@/lib/dates";

export function EventHeader() {
  const { data: event } = useCurrentEvent();

  if (!event) {
    return <Skeleton className="h-24 rounded-xl" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <BackLink href="/events">Events</BackLink>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-3">
            <h1 className="truncate text-2xl font-semibold tracking-tight">
              {event.name}
            </h1>
            <StatusPill status={event.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {format(event.startsAt, "EEE, d MMM yyyy")},{" "}
            {formatTimeRange(event.startsAt, event.endsAt)} ·{" "}
            {event.mode === "ONLINE" ? "Online" : event.location}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {event.currentPageId && (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href={`/events/${event.id}/preview`} />}
            >
              <EyeIcon data-icon="inline-start" />
              {/* Icon only on phones, so the buttons fit on one line. */}
              <span className="max-sm:sr-only">Preview</span>
            </Button>
          )}
          <PublishButton event={event} />
          <EventActions event={event} />
        </div>
      </div>
    </div>
  );
}
