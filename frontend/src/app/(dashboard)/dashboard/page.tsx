import Link from "next/link";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Dashboard" description="How your events are doing.">
        <Button nativeButton={false} render={<Link href="/events/new" />}>
          New event
        </Button>
      </PageHeader>
      <DashboardOverview />
    </div>
  );
}
