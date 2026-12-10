"use client";

import { Render } from "@puckeditor/core";
import { landingConfig } from "@/components/landing/landing-config";
import type { OrgEvent } from "@/types/event";
import type { LandingPage } from "@/types/landing";

// A small, non-interactive picture of a page: rendered at full width and
// scaled down to a quarter.
export function PagePreview({
  event,
  content,
}: {
  event: OrgEvent;
  content: LandingPage;
}) {
  return (
    <div inert className="h-56 overflow-hidden border-b">
      <div className="h-[400%] w-[400%] origin-top-left scale-25">
        <Render config={landingConfig} data={content} metadata={{ event }} />
      </div>
    </div>
  );
}
