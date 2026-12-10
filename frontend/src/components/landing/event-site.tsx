"use client";

import { Render } from "@puckeditor/core";
import { landingConfig } from "@/components/landing/landing-config";
import { closedMessage } from "@/lib/tickets";
import type { OrgEvent } from "@/types/event";
import type { LandingPage } from "@/types/landing";

export function EventSite({
  event,
  content,
  registerHref,
}: {
  event: OrgEvent;
  content: LandingPage;
  registerHref: string;
}) {
  return (
    <>
      {event.closedReason === "cancelled" && (
        <p
          role="status"
          className="bg-destructive px-6 py-3 text-center text-sm font-medium text-white"
        >
          {closedMessage(event)}
        </p>
      )}
      <Render
        config={landingConfig}
        data={content}
        metadata={{ event, registerHref }}
      />
    </>
  );
}
