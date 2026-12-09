"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { toEventPayload } from "@/lib/events";
import type { EventInput } from "@/schemas/event.schema";
import * as eventService from "@/services/event.service";

const eventsKey = ["events"];

export function useEvents() {
  return useQuery({ queryKey: eventsKey, queryFn: eventService.listEvents });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: [...eventsKey, id],
    queryFn: () => eventService.getEvent(id),
  });
}

export function useSaveEvent(id?: string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async ({ media, ...details }: EventInput) => {
      const payload = toEventPayload(details);
      const event = id
        ? await eventService.updateEvent(id, payload)
        : await eventService.createEvent(payload);
      await eventService.saveEventMedia(event.id, media).catch(() =>
        toast.add({
          type: "warning",
          title: "Event saved, but some images failed",
          description: "Open Edit to add them again.",
        }),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      router.push("/events");
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventService.deleteEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: eventsKey }),
  });
}
