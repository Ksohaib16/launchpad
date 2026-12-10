"use client";

import {
  ClockIcon,
  EllipsisIcon,
  MapPinIcon,
  PaintbrushIcon,
  PencilIcon,
  VideoIcon,
} from "lucide-react";
import { format, isThisYear } from "date-fns";
import Link from "next/link";
import { useState } from "react";
import { CoverImage } from "@/components/cover-image";
import { DeleteEventDialog } from "@/components/events/delete-event-dialog";
import { DeleteEventItem } from "@/components/events/delete-event-item";
import { StatusPill } from "@/components/events/status-pill";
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
import type { OrgEvent } from "@/types/event";

export function EventRow({ event }: { event: OrgEvent }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const eventUrl = `/events/${event.id}`;

  return (
    <li className="relative flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
      <DateBlock iso={event.startsAt} />
      <Thumbnail event={event} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href={eventUrl}
            className="truncate font-medium after:absolute after:inset-0"
          >
            {event.name}
          </Link>
          <StatusPill status={event.status} />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <ClockIcon className="size-3.5 shrink-0" />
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
          <DropdownMenuItem
            disabled={event.lockedReason !== null}
            render={<Link href={`${eventUrl}/edit`} />}
          >
            <PencilIcon />
            Edit details
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href={`${eventUrl}/pages`} />}>
            <PaintbrushIcon />
            Landing page
          </DropdownMenuItem>
          <DeleteEventItem
            event={event}
            onClick={() => setConfirmingDelete(true)}
          />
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
      {imageUrl && <CoverImage src={imageUrl} />}
    </div>
  );
}
