import { api } from "@/lib/api";
import type { PageDraft, SavedPage } from "@/types/landing";

export async function listPages() {
  const { data } = await api.get<SavedPage[]>("/pages");
  return data;
}

export async function createPage(eventId: string, page: PageDraft) {
  const { data } = await api.post<SavedPage>("/pages", { eventId, ...page });
  return data;
}

export async function updatePage(id: string, page: PageDraft) {
  const { data } = await api.put<SavedPage>(`/pages/${id}`, page);
  return data;
}

export async function deletePage(id: string) {
  await api.delete(`/pages/${id}`);
}

export async function makeCurrentPage(id: string) {
  await api.put(`/pages/${id}/current`);
}
