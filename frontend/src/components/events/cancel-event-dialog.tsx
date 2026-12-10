"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { useCancelEvent } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

function emailNotice(count: number) {
  if (count === 0) {
    return "No one has registered yet.";
  }
  if (count === 1) {
    return "The 1 registered person gets an email saying it's cancelled.";
  }
  return `All ${count} registered people get an email saying it's cancelled.`;
}

function cancelDescription(event: OrgEvent) {
  return `${emailNotice(event.registrationCount)} The event stays in your list with its participants, but it can't be changed or published again.`;
}

export function CancelEventDialog({
  event,
  open,
  onOpenChange,
}: {
  event: OrgEvent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const cancelEvent = useCancelEvent(event.id);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Cancel ${event.name}?`}
      description={cancelDescription(event)}
      confirmLabel="Cancel event"
      cancelLabel="Keep event"
      pending={cancelEvent.isPending}
      onConfirm={() =>
        cancelEvent.mutate(undefined, { onSuccess: () => onOpenChange(false) })
      }
    />
  );
}
