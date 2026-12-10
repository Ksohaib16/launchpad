import { formatDistanceToNow } from "date-fns";
import { UsersIcon } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RecentRegistration } from "@/types/dashboard";

export function RecentRegistrations({
  registrations,
}: {
  registrations: RecentRegistration[];
}) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Recent registrations</CardTitle>
        <CardDescription>Across all your events.</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {registrations.length === 0 ? (
          <div className="p-(--card-spacing)">
            <EmptyState
              icon={<UsersIcon />}
              title="No registrations yet"
              description="People who register show up here."
            />
          </div>
        ) : (
          <ul className="divide-y">
            {registrations.map((registration) => (
              <li
                key={registration.id}
                className="flex flex-col gap-0.5 px-(--card-spacing) py-3 text-sm"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium">
                    {registration.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatDistanceToNow(registration.createdAt, {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                <span className="truncate text-muted-foreground">
                  {registration.ticket.name} ·{" "}
                  <Link
                    href={`/events/${registration.event.id}/participants`}
                    className="hover:text-foreground hover:underline"
                  >
                    {registration.event.name}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
