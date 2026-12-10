"use client";

import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/stat";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";

// The chart library is large, so it loads only when there is a chart.
const RegistrationsChart = dynamic(
  () =>
    import("@/components/events/registrations-chart").then(
      (mod) => mod.RegistrationsChart,
    ),
  { loading: () => <Skeleton className="h-48 rounded-lg" /> },
);

export function EventStats() {
  const { data: event } = useCurrentEvent();

  if (!event || event.tickets.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Registrations</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <Stat label="Total registrations" value={event.registrationCount} />
          <Stat label="Seats remaining" value={event.seatsLeft} />
        </div>
        <ul className="flex flex-col gap-4">
          {event.tickets.map((ticket) => (
            <li key={ticket.id}>
              <Progress value={(ticket.taken / ticket.seats) * 100}>
                <span className="text-sm font-medium">{ticket.name}</span>
                <span className="ml-auto text-sm text-muted-foreground tabular-nums">
                  {ticket.taken} of {ticket.seats}
                </span>
              </Progress>
            </li>
          ))}
        </ul>
        {event.registrationCount > 0 && (
          <RegistrationsChart eventId={event.id} />
        )}
      </CardContent>
    </Card>
  );
}
