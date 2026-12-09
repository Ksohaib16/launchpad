"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useDeleteEvent } from "@/hooks/use-events";
import type { OrgEvent } from "@/types/event";

interface DeleteEventDialogProps {
  event: OrgEvent;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
}: DeleteEventDialogProps) {
  const deleteEvent = useDeleteEvent();

  function confirmDelete() {
    deleteEvent.mutate(event.id, {
      onSuccess: () => onOpenChange(false),
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Couldn't delete the event",
          description: error.message,
        }),
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {event.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the event and its images. It can&apos;t be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteEvent.isPending}
            onClick={confirmDelete}
          >
            {deleteEvent.isPending && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
