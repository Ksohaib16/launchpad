"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { eventsKey } from "@/hooks/use-events";
import * as pageService from "@/services/page.service";
import type { PageDraft } from "@/types/landing";

const pagesKey = ["pages"];

// All of the organizer's saved pages, across their events.
export function usePages() {
  return useQuery({ queryKey: pagesKey, queryFn: pageService.listPages });
}

// Pages and events both change when a page is created or made current.
function useRefresh() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: pagesKey }),
      queryClient.invalidateQueries({ queryKey: eventsKey }),
    ]);
}

function showError(error: Error) {
  toast.add({
    type: "error",
    title: "Couldn't save",
    description: error.message,
  });
}

export function useCreatePage(eventId: string) {
  const refresh = useRefresh();
  const router = useRouter();

  return useMutation({
    mutationFn: (page: PageDraft) => pageService.createPage(eventId, page),
    onSuccess: async (page) => {
      await refresh();
      toast.add({ type: "success", title: "Page saved" });
      // Keep editing the page that now exists.
      router.replace(`/events/${eventId}/pages/${page.id}`);
    },
    onError: showError,
  });
}

export function useUpdatePage(id: string) {
  const refresh = useRefresh();

  return useMutation({
    mutationFn: (page: PageDraft) => pageService.updatePage(id, page),
    onSuccess: async () => {
      await refresh();
      toast.add({ type: "success", title: "Page saved" });
    },
    onError: showError,
  });
}

export function useDeletePage() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: pageService.deletePage,
    onSuccess: refresh,
    onError: showError,
  });
}

export function useMakeCurrentPage() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: pageService.makeCurrentPage,
    onSuccess: refresh,
    onError: showError,
  });
}
