"use client";

import { RecentRegistrations } from "@/components/dashboard/recent-registrations";
import { EventSection, NoEvents } from "@/components/events/events-list";
import { Stat } from "@/components/stat";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard } from "@/hooks/use-dashboard";

export function DashboardOverview() {
  const { data: dashboard } = useDashboard();

  if (!dashboard) {
    return <Skeleton className="h-96 rounded-xl" />;
  }
  if (dashboard.totals.events === 0) {
    return <NoEvents />;
  }

  const { totals } = dashboard;
  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="Total events" value={totals.events} />
        <Stat label="Active events" value={totals.active} />
        <Stat label="Total registrations" value={totals.registrations} />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-8">
          <EventSection
            title="Upcoming"
            events={dashboard.upcoming}
            total={totals.upcoming}
          />
          {totals.past > 0 && (
            <EventSection
              title="Past"
              events={dashboard.past}
              total={totals.past}
            />
          )}
        </div>
        <RecentRegistrations registrations={dashboard.recentRegistrations} />
      </div>
    </div>
  );
}
