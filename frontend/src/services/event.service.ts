import { api } from "@/lib/api";
import type { EventInput } from "@/schemas/event.schema";
import type { EventPayload, EventStatus, OrgEvent } from "@/types/event";
import type { FormField } from "@/types/form";
import type { TicketsPayload } from "@/lib/tickets";

export async function listEvents() {
  const { data } = await api.get<OrgEvent[]>("/events");
  return data;
}

export async function getEvent(id: string) {
  const { data } = await api.get<OrgEvent>(`/events/${id}`);
  return data;
}

export async function createEvent(input: EventPayload) {
  const { data } = await api.post<OrgEvent>("/events", input);
  return data;
}

export async function updateEvent(id: string, input: EventPayload) {
  const { data } = await api.put<OrgEvent>(`/events/${id}`, input);
  return data;
}

export async function updateEventForm(id: string, fields: FormField[]) {
  const { data } = await api.put<OrgEvent>(`/events/${id}/form`, { fields });
  return data;
}

export async function updateEventTickets(id: string, input: TicketsPayload) {
  const { data } = await api.put<OrgEvent>(`/events/${id}/tickets`, input);
  return data;
}

export async function updateEventStatus(id: string, status: EventStatus) {
  const { data } = await api.put<OrgEvent>(`/events/${id}/status`, { status });
  return data;
}

export async function setRegistrationClosed(id: string, closed: boolean) {
  const { data } = await api.put<OrgEvent>(`/events/${id}/registration`, {
    closed,
  });
  return data;
}

export async function cancelEvent(id: string) {
  const { data } = await api.post<OrgEvent>(`/events/${id}/cancel`);
  return data;
}

export async function deleteEvent(id: string) {
  await api.delete(`/events/${id}`);
}

export async function addGalleryImage(id: string, image: File) {
  const { data } = await api.postForm<OrgEvent>(`/events/${id}/gallery`, {
    image,
  });
  return data;
}

export async function removeGalleryImage(id: string, key: string) {
  const { data } = await api.delete<OrgEvent>(`/events/${id}/gallery/${key}`);
  return data;
}

export async function uploadEventImage(
  id: string,
  image: "banner" | "logo",
  file: File,
) {
  const { data } = await api.putForm<OrgEvent>(`/events/${id}/${image}`, {
    [image]: file,
  });
  return data;
}

export async function saveEventMedia(id: string, media: EventInput["media"]) {
  await Promise.all([
    media.banner && uploadEventImage(id, "banner", media.banner),
    media.logo && uploadEventImage(id, "logo", media.logo),
    ...media.removedGalleryKeys.map((key) => removeGalleryImage(id, key)),
  ]);
  for (const image of media.gallery) {
    await addGalleryImage(id, image);
  }
}
