"use client";

import { useParams } from "next/navigation";
import { EventForm } from "@/components/events/event-form";
import { FormAlert } from "@/components/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvent } from "@/hooks/use-events";
import { toEventInput } from "@/lib/events";

export function EditEvent() {
  const { id } = useParams<{ id: string }>();
  const { data: event, isPending, error } = useEvent(id);

  if (isPending) {
    return <Skeleton className="h-96 rounded-xl" />;
  }

  if (error) {
    return <FormAlert message={error.message} />;
  }

  return <EventForm defaultValues={toEventInput(event)} event={event} />;
}
