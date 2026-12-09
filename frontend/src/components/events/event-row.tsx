"use client";

import {
  ClockIcon,
  EllipsisIcon,
  MapPinIcon,
  PencilIcon,
  Trash2Icon,
  VideoIcon,
} from "lucide-react";
import { format, isThisYear } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatTimeRange } from "@/lib/dates";
import { categoryLabel } from "@/lib/events";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";

export function EventRow({ event }: { event: OrgEvent }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const editUrl = `/events/${event.id}/edit`;

  return (
    <li className="relative flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
      <DateBlock iso={event.startsAt} />
      <Thumbnail event={event} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={editUrl}
          className="truncate font-medium after:absolute after:inset-0"
        >
          {event.name}
        </Link>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <ClockIcon className="size-3.5" />
            {format(event.startsAt, "EEE")},{" "}
            {formatTimeRange(event.startsAt, event.endsAt)}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            {event.mode === "ONLINE" ? (
              <VideoIcon className="size-3.5 shrink-0" />
            ) : (
              <MapPinIcon className="size-3.5 shrink-0" />
            )}
            <span className="truncate">
              {event.mode === "ONLINE" ? "Online" : event.location}
            </span>
          </span>
        </div>
      </div>
      <Badge variant="secondary" className="max-md:hidden">
        {categoryLabel(event.category)}
      </Badge>
      <StatusPill status={event.status} />
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative z-10"
              aria-label={`Actions for ${event.name}`}
            />
          }
        >
          <EllipsisIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem render={<Link href={editUrl} />}>
            <PencilIcon />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setConfirmingDelete(true)}
          >
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DeleteEventDialog
        event={event}
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
      />
    </li>
  );
}

function DateBlock({ iso }: { iso: string }) {

  return (
    <div className="flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-lg border bg-background text-center shadow-xs">
      <span className="w-full bg-muted py-0.5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
        {format(iso, "MMM")}
      </span>
      <span className="pt-1 text-xl leading-none font-semibold tabular-nums">
        {format(iso, "d")}
      </span>
      <span className="pb-1 text-[10px] text-muted-foreground tabular-nums">
        {isThisYear(iso) ? "\u00a0" : format(iso, "yyyy")}
      </span>
    </div>
  );
}

function Thumbnail({ event }: { event: OrgEvent }) {
  const imageUrl = event.bannerUrl ?? event.logoUrl;

  return (
    <div className="relative hidden h-12 w-20 shrink-0 overflow-hidden rounded-md border bg-linear-to-br from-muted to-muted-foreground/15 sm:block">
      {imageUrl && (
        <Image src={imageUrl} alt="" fill unoptimized className="object-cover" />
      )}
    </div>
  );
}

function StatusPill({ status }: { status: OrgEvent["status"] }) {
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
