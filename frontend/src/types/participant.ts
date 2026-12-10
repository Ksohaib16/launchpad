import type { FormField } from "@/types/form";

export interface Participant {
  id: string;
  // Like "K7QM-29XD".
  code: string;
  name: string;
  email: string;
  phone: string;
  answers: Record<string, string | string[]>;
  // Questions as they were at registration.
  questions: FormField[];
  createdAt: string;
  // Null until checked in at the door.
  checkedInAt: string | null;
  ticket: { name: string };
}

export interface ParticipantFilters {
  search: string;
  // Empty = all tickets.
  ticketId: string;
  // "yyyy-MM-dd". Empty = no limit.
  from: string;
  to: string;
  // Empty = everyone.
  checkedIn: "" | "yes" | "no";
}

export interface DayCount {
  day: string;
  count: number;
}
