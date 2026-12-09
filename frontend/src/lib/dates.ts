import { format } from "date-fns";

// The form edits a date and two times; the API stores full timestamps.
export function toIso(date: string, time: string) {
  return new Date(`${date}T${time}`).toISOString();
}

export function formatTimeRange(startsAt: string, endsAt: string) {
  return `${format(startsAt, "h:mm a")} to ${format(endsAt, "h:mm a")}`;
}
