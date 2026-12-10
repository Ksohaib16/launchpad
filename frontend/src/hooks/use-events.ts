"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { toEventPayload } from "@/lib/events";
import type { TicketsPayload } from "@/lib/tickets";
import type { EventInput } from "@/schemas/event.schema";
import * as eventService from "@/services/event.service";
import type { EventStatus, OrgEvent } from "@/types/event";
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
// locked event goes to the error page with the server's reason. It waits for
// fresh data because editors copy the event once, when they open.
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

interface Toast {
  title: string;
  description?: string;
}

// Changes an event, refreshes every event query, and says so. Forms show
// their own errors, so the error toast is only for buttons.
function useEventMutation<Input>(
  mutationFn: (input: Input) => Promise<OrgEvent>,
  success: (event: OrgEvent) => Toast,
  errorTitle?: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (event) => {
      queryClient.invalidateQueries({ queryKey: eventsKey });
      toast.add({ type: "success", ...success(event) });
    },
    onError: (error) => {
      if (errorTitle) {
        toast.add({
          type: "error",
          title: errorTitle,
          description: error.message,
        });
      }
    },
  });
}

export const useSaveEventForm = (id: string) =>
  useEventMutation(
    (fields: FormField[]) => eventService.updateEventForm(id, fields),
    () => ({ title: "Form saved" }),
  );

export const useSaveTickets = (id: string) =>
  useEventMutation(
    (input: TicketsPayload) => eventService.updateEventTickets(id, input),
    () => ({ title: "Tickets saved" }),
  );

export const useEventStatus = (id: string) =>
  useEventMutation(
    (status: EventStatus) => eventService.updateEventStatus(id, status),
    (event) => ({
      title:
        event.status === "PUBLISHED" ? "Event published" : "Event unpublished",
    }),
    "Couldn't update",
  );

export const useRegistrationClosed = (id: string) =>
  useEventMutation(
    (closed: boolean) => eventService.setRegistrationClosed(id, closed),
    (event) => ({
      title: event.registrationClosed
        ? "Registrations closed"
        : "Registrations open",
    }),
    "Couldn't update registrations",
  );

export const useCancelEvent = (id: string) =>
  useEventMutation(
    () => eventService.cancelEvent(id),
    () => ({
      title: "Event cancelled",
      description: "Everyone registered has been emailed.",
    }),
    "Couldn't cancel the event",
  );

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventService.deleteEvent,
    // Not the deleted event itself, it would 404.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: eventsKey, exact: true }),
  });
}
