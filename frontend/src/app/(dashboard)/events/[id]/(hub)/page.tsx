import { EventSetup } from "@/components/events/event-setup";
import { PublicLinkCard } from "@/components/events/public-link-card";

export default function EventPage() {
  return (
    <>
      <PublicLinkCard />
      <EventSetup />
    </>
  );
}
