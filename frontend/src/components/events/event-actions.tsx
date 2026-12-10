"use client";

import { BanIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CancelEventDialog } from "@/components/events/cancel-event-dialog";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { Button } from "@/components/ui/button";
import type { OrgEvent } from "@/types/event";

// Cancel and delete, in the event header.
export function EventActions({ event }: { event: OrgEvent }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"cancel" | "delete" | null>(null);
  const closeDialog = (open: boolean) => {
    if (!open) setDialog(null);
  };

  return (
    <>
      {event.status !== "CANCELLED" && (
        <Button variant="outline" onClick={() => setDialog("cancel")}>
          <BanIcon data-icon="inline-start" />
          Cancel event
        </Button>
      )}
      <Button
        variant="outline"
        size="icon"
        aria-label="Delete event"
        title={event.deleteBlocker ?? "Delete event"}
        disabled={event.deleteBlocker !== null}
        onClick={() => setDialog("delete")}
      >
        <Trash2Icon />
      </Button>
      <CancelEventDialog
        event={event}
        open={dialog === "cancel"}
        onOpenChange={closeDialog}
      />
      <DeleteEventDialog
        event={event}
        open={dialog === "delete"}
        onOpenChange={closeDialog}
        onDeleted={() => router.push("/events")}
      />
    </>
  );
}
