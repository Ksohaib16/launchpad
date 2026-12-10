"use client";

import { BanIcon, EllipsisIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CancelEventDialog } from "@/components/events/cancel-event-dialog";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { DeleteEventItem } from "@/components/events/delete-event-item";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { OrgEvent } from "@/types/event";

export function EventActions({ event }: { event: OrgEvent }) {
  const router = useRouter();
  const [dialog, setDialog] = useState<"cancel" | "delete" | null>(null);
  const closeDialog = (open: boolean) => !open && setDialog(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="icon" aria-label="More actions" />
          }
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {event.status !== "CANCELLED" && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDialog("cancel")}
            >
              <BanIcon />
              Cancel event
            </DropdownMenuItem>
          )}
          <DeleteEventItem event={event} onClick={() => setDialog("delete")} />
        </DropdownMenuContent>
      </DropdownMenu>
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
