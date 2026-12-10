import { format } from "date-fns";
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  VideoIcon,
  type LucideIcon,
} from "lucide-react";
import { formatTimeRange } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";

export function EventSummary({ event }: { event: OrgEvent }) {
  const online = event.mode === "ONLINE";
  const PlaceIcon = online ? VideoIcon : MapPinIcon;

  return (
    <ul className="flex flex-col gap-4">
      <InfoRow
        tile={
          <div className={cn(TILE, "flex-col")}>
            <span className="w-full bg-current/10 text-center text-[10px] leading-4 font-semibold uppercase">
              {format(event.startsAt, "MMM")}
            </span>
            <span className="flex-1 text-lg leading-7 font-semibold">
              {format(event.startsAt, "d")}
            </span>
          </div>
        }
        title={format(event.startsAt, "EEEE, d MMMM")}
        subtitle={formatTimeRange(event.startsAt, event.endsAt)}
      />
      <InfoRow
        tile={
          <div className={TILE}>
            <PlaceIcon className="size-5" />
          </div>
        }
        title={online ? "Online event" : event.location}
        subtitle={online ? "The link is shared after you register" : "Venue"}
      />
    </ul>
  );
}

const TILE =
  "flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-current/15";

function InfoRow({
  tile,
  title,
  subtitle,
}: {
  tile: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <li className="flex items-center gap-4">
      {tile}
      <div className="min-w-0">
        <p className="truncate font-semibold">{title}</p>
        <p className="truncate text-sm opacity-70">{subtitle}</p>
      </div>
    </li>
  );
}

export function EventFacts({
  event,
  className,
}: {
  event: OrgEvent;
  className: string;
}) {
  const online = event.mode === "ONLINE";

  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-2 text-sm", className)}>
      <Detail icon={CalendarIcon}>
        {format(event.startsAt, "EEEE, d MMMM yyyy")}
      </Detail>
      <Detail icon={ClockIcon}>
        {formatTimeRange(event.startsAt, event.endsAt)}
      </Detail>
      <Detail icon={online ? VideoIcon : MapPinIcon}>
        {online ? "Online" : event.location}
      </Detail>
    </ul>
  );
}

export function Detail({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <Icon className="size-4 shrink-0" />
      {/* Long emails and links wrap instead of running off the edge. */}
      <span className="min-w-0 wrap-anywhere">{children}</span>
    </li>
  );
}
