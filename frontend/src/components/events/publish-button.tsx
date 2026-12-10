"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useEventStatus } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

export function PublishButton({ event }: { event: OrgEvent }) {
  const setStatus = useEventStatus(event.id);
  if (event.status === "CANCELLED") {
    return null;
  }
  const published = event.status === "PUBLISHED";
  const missing = published ? null : event.publishBlocker;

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
