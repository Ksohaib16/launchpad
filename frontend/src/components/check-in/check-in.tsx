"use client";

import { CircleCheckIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { FormAlert } from "@/components/form-alert";
import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useCheckIn, useCheckInRegistration } from "@/hooks/use-check-in";
import { formatDateTime } from "@/lib/dates";
import type { CheckInRegistration } from "@/types/check-in";

// Opened by scanning a ticket's QR code. Shows the person first, so the
// organizer can check it's them, then checks them in with one tap.
export function CheckIn() {
  const { id } = useParams<{ id: string }>();
  const { data: registration } = useCheckInRegistration(id);

  if (!registration) {
    return <Skeleton className="mx-auto h-80 w-full max-w-md rounded-xl" />;
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="border-b">
        <CardDescription>{registration.event.name}</CardDescription>
        <CardTitle className="text-2xl">{registration.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-muted-foreground">Ticket</dt>
            <dd className="font-medium">{registration.ticket.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Registration ID</dt>
            <dd className="font-mono font-medium">{registration.code}</dd>
          </div>
        </dl>
        <CheckInAction registration={registration} />
      </CardContent>
    </Card>
  );
}

function CheckInAction({
  registration,
}: {
  registration: CheckInRegistration;
}) {
  const checkIn = useCheckIn(registration.id);

  if (registration.checkInBlocker) {
    return <Notice text={registration.checkInBlocker} />;
  }
  if (registration.justCheckedIn) {
    return (
      <p className="flex items-center justify-center gap-2 rounded-lg bg-green-600/10 py-4 font-medium text-green-700 dark:text-green-400">
        <CircleCheckIcon className="size-5" />
        Checked in. Enjoy the event!
      </p>
    );
  }
  if (registration.checkedInAt) {
    return (
      <Notice
        text={`Already checked in at ${formatDateTime(registration.checkedInAt)}.`}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <FormAlert message={checkIn.error?.message} />
      <Button
        size="xl"
        disabled={checkIn.isPending}
        onClick={() => checkIn.mutate()}
      >
        {checkIn.isPending && <Spinner data-icon="inline-start" />}
        Check in
      </Button>
    </div>
  );
}
