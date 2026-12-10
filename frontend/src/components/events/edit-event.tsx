"use client";

import { EventForm } from "@/components/events/event-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useDraftEvent } from "@/hooks/use-events";
import { toEventInput } from "@/lib/events";

export function EditEvent() {
  const event = useDraftEvent();

  if (!event) {
    return <Skeleton className="h-96 rounded-xl" />;
  }

  return <EventForm defaultValues={toEventInput(event)} event={event} />;
}
