"use client";

import { isBefore } from "date-fns";
import { CalendarPlusIcon } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { EventRow } from "@/components/events/event-row";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

export function EventsList() {
  const { data: events, isPending, error } = useEvents();

  if (isPending) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-18 rounded-xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return <FormAlert message={error.message} />;
  }

  if (events.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarPlusIcon />
          </EmptyMedia>
          <EmptyTitle>No events yet</EmptyTitle>
          <EmptyDescription>
            Create your first event to start building its page and
            collecting registrations.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button nativeButton={false} render={<Link href="/events/new" />}>
            New event
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return <EventSections events={events} />;
}

function EventSections({ events }: { events: OrgEvent[] }) {
  const [now] = useState(Date.now);
  const isPast = (event: OrgEvent) => isBefore(event.endsAt, now);
  const upcoming = events.filter((event) => !isPast(event)).reverse();
  const past = events.filter(isPast);

  return (
    <div className="flex flex-col gap-8">
      <EventSection title="Upcoming" events={upcoming} />
      {past.length > 0 && <EventSection title="Past" events={past} />}
    </div>
  );
}

function EventSection({
  title,
  events,
}: {
  title: string;
  events: OrgEvent[];
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {title}
        <span className="rounded-full bg-muted px-2 text-xs tabular-nums">
          {events.length}
        </span>
      </h2>
      {events.length > 0 ? (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card shadow-xs">
          {events.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No upcoming events. Create one to get started.
        </p>
      )}
    </section>
  );
}
