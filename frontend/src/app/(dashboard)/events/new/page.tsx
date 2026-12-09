import { PageHeader } from "@/components/dashboard/page-header";
import { CreateEvent } from "@/components/events/create-event";

export default function NewEventPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader
        title="New event"
        description="Add the details now. You can build the event page next."
      />
      <CreateEvent />
    </div>
  );
}
