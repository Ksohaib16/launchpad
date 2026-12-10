"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useEventStatus } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

// What has to be done before the event can go live, or null when ready.
function missingStep(event: OrgEvent) {
  if (!event.currentPageId) {
    return "Save a landing page first";
  }
  if (event.tickets.length === 0) {
    return "Add a ticket type first";
  }
  return null;
}

export function PublishButton({ event }: { event: OrgEvent }) {
  const setStatus = useEventStatus(event.id);
  const published = event.status === "PUBLISHED";
  const missing = published ? null : missingStep(event);

  return (
    <Button
      variant={published ? "outline" : "default"}
      disabled={setStatus.isPending || missing !== null}
      title={missing ?? undefined}
      onClick={() => setStatus.mutate(published ? "DRAFT" : "PUBLISHED")}
    >
      {setStatus.isPending && <Spinner data-icon="inline-start" />}
      {published ? "Unpublish" : "Publish"}
    </Button>
  );
}
