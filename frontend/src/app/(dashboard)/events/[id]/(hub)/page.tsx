import { EventSetup } from "@/components/events/event-setup";
import { EventStats } from "@/components/events/event-stats";
import { PublicLinkCard } from "@/components/events/public-link-card";

export default function EventPage() {
  return (
    <>
      <PublicLinkCard />
      <EventStats />
      <EventSetup />
    </>
  );
}
