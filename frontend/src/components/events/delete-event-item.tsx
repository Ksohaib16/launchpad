import { Trash2Icon } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import type { OrgEvent } from "@/types/event";

export function DeleteEventItem({
  event,
  onClick,
}: {
  event: OrgEvent;
  onClick: () => void;
}) {
  return (
    <DropdownMenuItem
      variant="destructive"
      disabled={event.deleteBlocker !== null}
      onClick={onClick}
      className="items-start"
    >
      <Trash2Icon className="mt-0.5" />
      <span className="flex flex-col">
        Delete
        {event.deleteBlocker && (
          <span className="text-xs text-muted-foreground">
            {event.deleteBlocker}
          </span>
        )}
      </span>
    </DropdownMenuItem>
  );
}
