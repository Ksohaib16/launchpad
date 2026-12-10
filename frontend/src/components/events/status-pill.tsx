import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";

export function StatusPill({ status }: { status: OrgEvent["status"] }) {
  const published = status === "PUBLISHED";
  return (
    <span className="flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium">
      <span
        className={cn(
          "size-1.5 rounded-full",
          published ? "bg-emerald-500" : "bg-amber-500",
        )}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}
