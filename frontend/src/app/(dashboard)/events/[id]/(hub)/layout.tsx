import { EventHeader } from "@/components/events/event-header";

// The event header (Preview, Publish) shows on the event page and its
// details form.
export default function EventLayout({ children }: LayoutProps<"/events/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <EventHeader />
      {children}
    </div>
  );
}
