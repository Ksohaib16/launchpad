"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";

interface SetupStep {
  title: string;
  description: string;
  done?: boolean;
  action?: { label: string; href: string };
  // The button is disabled while the event is published.
  locked?: boolean;
}

function setupSteps(event: OrgEvent): SetupStep[] {
  return [
    {
      title: "Event details",
      description: "Name, date, place and images.",
      done: true,
      action: { label: "Edit", href: `/events/${event.id}/edit` },
      locked: event.status === "PUBLISHED",
    },
    {
      title: "Landing page",
      description: "The page people see before registering.",
      done: event.currentPageId !== null,
      action: {
        label: event.currentPageId ? "Manage pages" : "Build page",
        href: `/events/${event.id}/pages`,
      },
    },
    {
      title: "Registration form",
      description: "What to ask when people register.",
      done: event.formFields.length > 0,
      action: {
        label: event.formFields.length > 0 ? "Edit form" : "Build form",
        href: `/events/${event.id}/form`,
      },
      locked: event.status === "PUBLISHED",
    },
    {
      title: "Tickets",
      description: "Ticket types, seats and dates.",
    },
  ];
}

export function EventSetup() {
  const { data: event } = useCurrentEvent();

  if (!event) {
    return <Skeleton className="h-80 rounded-xl" />;
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Set up your event</CardTitle>
        <CardDescription>
          {event.status === "PUBLISHED"
            ? "Published. Unpublish to change details or the live page."
            : "Finish these steps, then publish."}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <ol className="divide-y">
          {setupSteps(event).map((step, index) => (
            <li
              key={step.title}
              className={cn(
                "flex items-center gap-4 px-(--card-spacing) py-4",
                !step.action && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                  step.done &&
                    "border-primary bg-primary text-primary-foreground",
                )}
              >
                {step.done ? <CheckIcon className="size-4" /> : index + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="font-medium">{step.title}</p>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
              <StepAction step={step} />
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}

function StepAction({ step }: { step: SetupStep }) {
  if (!step.action) {
    return step.done ? null : (
      <span className="text-xs text-muted-foreground">Coming next</span>
    );
  }
  if (step.locked) {
    return (
      <Button variant="outline" disabled>
        {step.action.label}
      </Button>
    );
  }
  return (
    <Button
      variant={step.done ? "outline" : "default"}
      nativeButton={false}
      render={<Link href={step.action.href} />}
    >
      {step.action.label}
    </Button>
  );
}
