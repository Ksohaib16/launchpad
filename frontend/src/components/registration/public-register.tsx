"use client";

import { DEFAULT_THEME } from "@/components/landing/landing-templates";
import { RegisterPage } from "@/components/registration/register-page";
import { toast } from "@/components/ui/toast";
import type { PublicEvent } from "@/types/event";

// The register page visitors open from the event's public page.
export function PublicRegister({
  event,
  eventHref,
}: {
  event: PublicEvent;
  eventHref: string;
}) {
  return (
    <RegisterPage
      event={event}
      theme={event.page.root.props ?? DEFAULT_THEME}
      backHref={eventHref}
      onSubmit={() =>
        toast.add({
          type: "info",
          title: "Almost there",
          description: "Saving registrations is the next step we're building.",
        })
      }
    />
  );
}
