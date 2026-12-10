"use client";

import { ArrowLeftIcon, InfoIcon } from "lucide-react";
import Link from "next/link";
import { RegistrationConfirmed } from "@/components/registration/registration-confirmed";
import {
  RegistrationForm,
  type SubmitRegistration,
} from "@/components/registration/registration-form";
import { EventSummary } from "@/components/landing/blocks/event-info";
import { LandingShell } from "@/components/landing/landing-shell";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { registrationClosedReason, ticketOptions } from "@/lib/tickets";
import type { OrgEvent } from "@/types/event";
import type { Registration } from "@/types/form";
import type { LandingRoot } from "@/types/landing";

export function RegisterPage({
  event,
  theme,
  preview = false,
  backHref,
  registered,
  onSubmit,
}: {
  event: OrgEvent;
  theme: LandingRoot;
  // A link back to the event's page, on the public register page.
  backHref?: string;
  // The organizer's preview shows the form even when registration is closed.
  preview?: boolean;
  // Once set, the confirmation shows in place of the form.
  registered?: Registration | null;
  onSubmit: SubmitRegistration;
}) {
  const closedReason = registrationClosedReason(event);

  return (
    <LandingShell root={theme}>
      <div className="mx-auto flex min-h-full max-w-xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-5">
          {backHref && (
            <Link
              href={backHref}
              className="flex w-fit items-center gap-1.5 text-sm opacity-70 hover:opacity-100"
            >
              <ArrowLeftIcon className="size-4" />
              Back to the event
            </Link>
          )}
          <div className="flex flex-col gap-1">
            <p className="text-sm opacity-70">Register for</p>
            <h1 className="text-3xl font-bold tracking-tight">{event.name}</h1>
          </div>
          <EventSummary event={event} />
        </div>
        <Card className="light rounded-3xl shadow-2xl shadow-black/10 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
          <CardContent className="flex flex-col gap-6">
            {registered ? (
              <RegistrationConfirmed registration={registered} />
            ) : (
              <RegistrationArea
                event={event}
                preview={preview}
                closedReason={closedReason}
                onSubmit={onSubmit}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </LandingShell>
  );
}

// The form, with the reason when registration isn't open.
function RegistrationArea({
  event,
  preview,
  closedReason,
  onSubmit,
}: {
  event: OrgEvent;
  preview: boolean;
  closedReason: string | null;
  onSubmit: SubmitRegistration;
}) {
  return (
    <>
      {closedReason && (
        <Alert>
          <InfoIcon />
          <AlertTitle>{closedReason}</AlertTitle>
        </Alert>
      )}
      {(preview || !closedReason) && (
        <RegistrationForm
          tickets={ticketOptions(event)}
          fields={event.formFields}
          onSubmit={onSubmit}
        />
      )}
    </>
  );
}
