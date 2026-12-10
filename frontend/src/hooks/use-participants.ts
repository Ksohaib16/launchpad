"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { eventsKey } from "@/hooks/use-events";
import * as participantService from "@/services/participant.service";
import type { ParticipantFilters } from "@/types/participant";

// Under the event's key, so event changes refresh them.
export function useParticipants(eventId: string, filters: ParticipantFilters) {
  return useQuery({
    queryKey: [...eventsKey, eventId, "participants", filters],
    queryFn: () => participantService.listParticipants(eventId, filters),
    // Keep the old rows on screen while new filters load.
    placeholderData: keepPreviousData,
  });
}

export function useRegistrationsPerDay(eventId: string) {
  return useQuery({
    queryKey: [...eventsKey, eventId, "registrations-per-day"],
    queryFn: () => participantService.registrationsPerDay(eventId),
  });
}
