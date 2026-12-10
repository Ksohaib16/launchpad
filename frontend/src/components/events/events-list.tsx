"use client";

import { CalendarPlusIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { EventRow } from "@/components/events/event-row";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

export function EventsList() {
  const { data: events } = useEvents();

  if (!events) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-18 rounded-xl" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return <NoEvents />;
  }

  return <EventSections events={events} />;
}

export function NoEvents() {
  return (
    <EmptyState
      icon={<CalendarPlusIcon />}
      title="No events yet"
      description="Create your first event to start building its page and collecting registrations."
    >
      <Button nativeButton={false} render={<Link href="/events/new" />}>
        New event
      </Button>
    </EmptyState>
  );
}

function EventSections({ events }: { events: OrgEvent[] }) {
  const upcoming = events.filter((event) => !event.ended).reverse();
  const past = events.filter((event) => event.ended);

  return (
    <div className="flex flex-col gap-8">
      <EventSection title="Upcoming" events={upcoming} />
      {past.length > 0 && <EventSection title="Past" events={past} />}
    </div>
  );
}

// `total` is for lists that show only some of the events.
export function EventSection({
  title,
  events,
  total = events.length,
}: {
  title: string;
  events: OrgEvent[];
  total?: number;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        {title}
        <span className="rounded-full bg-muted px-2 text-xs tabular-nums">
          {total}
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
