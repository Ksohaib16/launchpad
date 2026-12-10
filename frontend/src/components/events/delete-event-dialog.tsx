"use client";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { toast } from "@/components/ui/toast";
import { useDeleteEvent } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

interface DeleteEventDialogProps {
  event: OrgEvent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
  onDeleted,
}: DeleteEventDialogProps) {
  const deleteEvent = useDeleteEvent();

  function confirmDelete() {
    deleteEvent.mutate(event.id, {
      onSuccess: () => {
        onOpenChange(false);
        onDeleted?.();
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Couldn't delete the event",
          description: error.message,
        }),
    });
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${event.name}?`}
      description="This removes the event and its images. It can't be undone."
      confirmLabel="Delete"
      pending={deleteEvent.isPending}
      onConfirm={confirmDelete}
    />
  );
}
