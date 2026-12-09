import { Suspense } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EditEvent } from "@/components/events/edit-event";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditEventPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader title="Edit event" />
      <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
        <EditEvent />
      </Suspense>
    </div>
  );
}
