import { EventHeader } from "@/components/events/event-header";
import { EventNav } from "@/components/events/event-nav";

export default function EventLayout({ children }: LayoutProps<"/events/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <EventHeader />
      <EventNav />
      {children}
    </div>
  );
}
