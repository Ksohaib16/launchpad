"use client";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useEventStatus } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

export function PublishButton({ event }: { event: OrgEvent }) {
  const setStatus = useEventStatus(event.id);
  const published = event.status === "PUBLISHED";

  return (
    <Button
      variant={published ? "outline" : "default"}
      disabled={setStatus.isPending || !event.currentPageId}
      title={event.currentPageId ? undefined : "Save a landing page first"}
      onClick={() => setStatus.mutate(published ? "DRAFT" : "PUBLISHED")}
    >
      {setStatus.isPending && <Spinner data-icon="inline-start" />}
      {published ? "Unpublish" : "Publish"}
    </Button>
  );
}
