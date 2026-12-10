import type { Metadata } from "next";
import { Participants } from "@/components/participants/participants";

export const metadata: Metadata = { title: "Participants" };

export default function ParticipantsPage() {
  return <Participants />;
}
