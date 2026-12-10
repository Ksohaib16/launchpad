"use client";

import { Render } from "@puckeditor/core";
import { landingConfig } from "@/components/landing/landing-config";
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
    <Render
      config={landingConfig}
      data={content}
      metadata={{ event, registerHref }}
    />
  );
}
