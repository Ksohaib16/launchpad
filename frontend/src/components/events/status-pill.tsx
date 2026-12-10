import { cn } from "@/lib/utils";
import type { EventStatus } from "@/types/event";

const STATUS: Record<EventStatus, { label: string; dot: string }> = {
  DRAFT: { label: "Draft", dot: "bg-amber-500" },
  PUBLISHED: { label: "Published", dot: "bg-emerald-500" },
  CANCELLED: { label: "Cancelled", dot: "bg-destructive" },
};

export function StatusPill({ status }: { status: EventStatus }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium">
      <span className={cn("size-1.5 rounded-full", STATUS[status].dot)} />
      {STATUS[status].label}
    </span>
  );
}
