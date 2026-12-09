"use client";

import { EventForm } from "@/components/events/event-form";
import { Skeleton } from "@/components/ui/skeleton";
import { useMe } from "@/hooks/use-auth";
import { newEventInput } from "@/lib/events";

export function CreateEvent() {
  const { data: user } = useMe();

  if (!user) {
    return <Skeleton className="h-96 rounded-xl" />;
  }

  return <EventForm defaultValues={newEventInput(user)} />;
}
