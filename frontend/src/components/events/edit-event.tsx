"use client";

import { EventForm } from "@/components/events/event-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { EVENT_LOCKED, toEventInput } from "@/lib/events";

export function EditEvent() {
  const { data: event, isFetchedAfterMount } = useCurrentEvent();

  if (!event || !isFetchedAfterMount) {
    return <Skeleton className="h-96 rounded-xl" />;
  }
  if (event.status === "PUBLISHED") {
    throw new Error(EVENT_LOCKED);
  }

  return <EventForm defaultValues={toEventInput(event)} event={event} />;
}
