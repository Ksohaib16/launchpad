import type { EventStatus } from "@/types/event";

// A registration as the organizer sees it at the door.
export interface CheckInRegistration {
  id: string;
  code: string;
  name: string;
  checkedInAt: string | null;
  ticket: { name: string };
  event: { id: string; name: string; status: EventStatus };
  // Why check-in is blocked, or null.
  checkInBlocker: string | null;
  // Only after a check-in: false if someone had already checked them in.
  justCheckedIn?: boolean;
}
