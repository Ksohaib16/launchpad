"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { toEventPayload } from "@/lib/events";
import type { TicketsPayload } from "@/lib/tickets";
import type { EventInput } from "@/schemas/event.schema";
import * as eventService from "@/services/event.service";
import type { EventStatus } from "@/types/event";
import type { FormField } from "@/types/form";

export const eventsKey = ["events"];

export function useEvents() {
  return useQuery({ queryKey: eventsKey, queryFn: eventService.listEvents });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: [...eventsKey, id],
    queryFn: () => eventService.getEvent(id),
  });
}

// The event whose id is in the URL, e.g. /events/[id]/landing.
export function useCurrentEvent() {
  const { id } = useParams<{ id: string }>();
  return useEvent(id);
}

// The event in the URL, for pages that edit it. Null while it loads; a
// published event is locked, so the error page explains that instead.
export function useDraftEvent() {
  const { data: event, isFetchedAfterMount } = useCurrentEvent();
  if (!event || !isFetchedAfterMount) {
    return null;
  }
  if (event.lockedReason) {
    throw new Error(event.lockedReason);
  }
  return event;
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
          description: "Open Details to add them again.",
        }),
      );
      return event;
    },
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({
        type: "success",
        title: id ? "Event saved" : "Event created",
      });
      router.push(`/events/${event.id}`);
    },
  });
}

export function useSaveEventForm(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (fields: FormField[]) =>
      eventService.updateEventForm(id, fields),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({ type: "success", title: "Form saved" });
    },
  });
}

export function useSaveTickets(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TicketsPayload) =>
      eventService.updateEventTickets(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({ type: "success", title: "Tickets saved" });
    },
  });
}

export function useEventStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: EventStatus) =>
      eventService.updateEventStatus(id, status),
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({
        type: "success",
        title:
          event.status === "PUBLISHED"
            ? "Event published"
            : "Event unpublished",
      });
    },
    onError: (error) =>
      toast.add({
        type: "error",
        title: "Couldn't update",
        description: error.message,
      }),
  });
}

export function useRegistrationClosed(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (closed: boolean) =>
      eventService.setRegistrationClosed(id, closed),
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({
        type: "success",
        title: event.registrationClosed
          ? "Registrations closed"
          : "Registrations open",
      });
    },
  });
}

export function useCancelEvent(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => eventService.cancelEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({
        type: "success",
        title: "Event cancelled",
        description: "Everyone registered has been emailed.",
      });
    },
    onError: (error) =>
      toast.add({
        type: "error",
        title: "Couldn't cancel the event",
        description: error.message,
      }),
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventService.deleteEvent,
    // Not the deleted event itself, it would 404.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: eventsKey, exact: true }),
  });
}
