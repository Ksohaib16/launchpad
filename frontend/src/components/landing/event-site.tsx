"use client";

import { Render } from "@puckeditor/core";
import { landingConfig } from "@/components/landing/landing-config";
import type { OrgEvent } from "@/types/event";
import type { LandingPage } from "@/types/landing";

// The event's site: its landing page, then the registration section that
// the page's Register buttons link to.
export function EventSite({
  event,
  content,
}: {
  event: OrgEvent;
  content: LandingPage;
}) {
  return (
    <>
      <Render config={landingConfig} data={content} metadata={{ event }} />
      <section id="register" className="border-t px-6 py-16">
        <div className="mx-auto max-w-xl rounded-xl border p-6 text-center">
          <h2 className="text-xl font-semibold">Register</h2>
          <p className="text-sm text-muted-foreground">
            The registration form will show here.
          </p>
        </div>
      </section>
    </>
  );
}
