"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { eventsKey } from "@/hooks/use-events";
import * as checkInService from "@/services/check-in.service";

const registrationKey = (id: string) => ["check-in", id];

export function useCheckInRegistration(id: string) {
  return useQuery({
    queryKey: registrationKey(id),
    queryFn: () => checkInService.getRegistration(id),
  });
}

export function useCheckIn(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => checkInService.checkIn(id),
    onSuccess: (registration) => {
      queryClient.setQueryData(registrationKey(id), registration);
      // Only this event's participants list changes.
      queryClient.invalidateQueries({
        queryKey: [...eventsKey, registration.event.id],
      });
    },
  });
}
