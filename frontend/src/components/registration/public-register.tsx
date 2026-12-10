"use client";

import { useState } from "react";
import { DEFAULT_THEME } from "@/components/landing/landing-templates";
import { RegisterPage } from "@/components/registration/register-page";
import { eventPath } from "@/lib/public-events";
import { register } from "@/services/registration.service";
import type { PublicEvent } from "@/types/event";
import type { Registration } from "@/types/form";

// The register page visitors open from the event's public page. After a
// successful registration it shows the confirmation.
export function PublicRegister({
  event,
  organization,
}: {
  event: PublicEvent;
  organization: string;
}) {
  const [registered, setRegistered] = useState<Registration | null>(null);

  return (
    <RegisterPage
      event={event}
      theme={event.page.root.props ?? DEFAULT_THEME}
      backHref={eventPath(organization, event.slug)}
      registered={registered}
      onSubmit={async (input) =>
        setRegistered(await register(organization, event.slug, input))
      }
    />
  );
}
