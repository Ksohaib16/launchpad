import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { EventsList } from "@/components/events/events-list";
import { Button } from "@/components/ui/button";

export default function EventsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Events" description="Create and manage your events.">
        <Button nativeButton={false} render={<Link href="/events/new" />}>
          New event
        </Button>
      </PageHeader>
      <EventsList />
    </div>
  );
}
