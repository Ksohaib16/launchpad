import { addDays, parseISO } from "date-fns";
import { api } from "@/lib/api";
import type {
  DayCount,
  Participant,
  ParticipantFilters,
} from "@/types/participant";

// Days in the browser's time zone; `to` includes the whole day.
function filterParams({
  search,
  ticketId,
  from,
  to,
  checkedIn,
}: ParticipantFilters) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (ticketId) params.set("ticketId", ticketId);
  if (checkedIn) params.set("checkedIn", checkedIn);
  if (from) params.set("from", parseISO(from).toISOString());
  if (to) params.set("to", addDays(parseISO(to), 1).toISOString());
  return params;
}

export async function listParticipants(
  eventId: string,
  filters: ParticipantFilters,
) {
  const { data } = await api.get<Participant[]>(
    `/events/${eventId}/participants`,
    { params: filterParams(filters) },
  );
  return data;
}

export function participantsCsvUrl(
  eventId: string,
  filters: ParticipantFilters,
) {
  return api.getUri({
    url: `/events/${eventId}/participants/export`,
    params: filterParams(filters),
  });
}

export async function registrationsPerDay(eventId: string) {
  const { data } = await api.get<DayCount[]>(
    `/events/${eventId}/registrations-per-day`,
  );
  return data;
}
