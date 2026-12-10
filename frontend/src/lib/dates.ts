import { format } from "date-fns";

// The form edits a date and two times; the API stores full timestamps.
export function toIso(date: string, time: string) {
  return new Date(`${date}T${time}`).toISOString();
}

export function formatTimeRange(startsAt: string, endsAt: string) {
  return `${format(startsAt, "h:mm a")} to ${format(endsAt, "h:mm a")}`;
}

// One format for a moment in time, like "10 Dec, 8:45 PM".
export const formatDateTime = (iso: string) => format(iso, "d MMM, h:mm a");

export const formatCheckIn = (checkedInAt: string | null) =>
  checkedInAt ? formatDateTime(checkedInAt) : "Not yet";
