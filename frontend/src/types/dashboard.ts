import type { OrgEvent } from "@/types/event";

export interface RecentRegistration {
  id: string;
  name: string;
  createdAt: string;
  ticket: { name: string };
  event: { id: string; name: string };
}

export interface Dashboard {
  // upcoming and past count all of them; the lists below show the first few.
  totals: {
    events: number;
    upcoming: number;
    past: number;
    active: number;
    registrations: number;
  };
  upcoming: OrgEvent[];
  past: OrgEvent[];
  recentRegistrations: RecentRegistration[];
}
