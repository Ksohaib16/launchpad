"use client";

import { ArrowRightIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-3xl font-semibold tabular-nums">{value}</span>
    </div>
  );
}

export function EventStats() {
  const { data: event } = useCurrentEvent();

  if (!event || event.tickets.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Registrations</CardTitle>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href={`/events/${event.id}/participants`} />}
          >
            View participants
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat label="Total registrations" value={event.registrations} />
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
        {event.registrations > 0 && <RegistrationsChart eventId={event.id} />}
      </CardContent>
    </Card>
  );
}
