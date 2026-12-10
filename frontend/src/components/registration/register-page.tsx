"use client";

import { RegistrationForm } from "@/components/registration/registration-form";
import { EventSummary } from "@/components/landing/blocks/event-info";
import { LandingShell } from "@/components/landing/landing-shell";
import { Card, CardContent } from "@/components/ui/card";
import type { OrgEvent } from "@/types/event";
import type { RegistrationInput } from "@/types/form";
import type { LandingRoot } from "@/types/landing";

export function RegisterPage({
  event,
  theme,
  onSubmit,
}: {
  event: OrgEvent;
  theme: LandingRoot;
  onSubmit: (input: RegistrationInput) => void;
}) {
  return (
    <LandingShell root={theme}>
      <div className="mx-auto flex min-h-full max-w-xl flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <p className="text-sm opacity-70">Register for</p>
            <h1 className="text-3xl font-bold tracking-tight">{event.name}</h1>
          </div>
          <EventSummary event={event} />
        </div>
        <Card className="light rounded-3xl shadow-2xl shadow-black/10 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
          <CardContent>
            <RegistrationForm fields={event.formFields} onSubmit={onSubmit} />
          </CardContent>
        </Card>
      </div>
    </LandingShell>
  );
}
