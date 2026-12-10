"use client";

import { useParams, useRouter } from "next/navigation";
import { PageEditor } from "@/components/landing/landing-builder";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { usePages, useUpdatePage } from "@/hooks/use-pages";
import { EVENT_LOCKED, isLivePage } from "@/lib/events";

export function EditLandingPage() {
  const router = useRouter();
  const { id, pageId } = useParams<{ id: string; pageId: string }>();
  const events = useCurrentEvent();
  const pages = usePages();
  const updatePage = useUpdatePage(pageId);
  const event = events.data;
  const page = pages.data?.find((saved) => saved.id === pageId);

  // The editor copies the page once, so it waits for fresh data instead of
  // starting from an outdated cached copy.
  if (!event || !events.isFetchedAfterMount || !pages.isFetchedAfterMount) {
    return <Skeleton className="h-svh rounded-none" />;
  }
  // Typed URLs to a missing or live page go to the error page.
  if (!page) {
    throw new Error("Page not found");
  }
  if (isLivePage(event, page.id)) {
    throw new Error(EVENT_LOCKED);
  }

  return (
    <PageEditor
      event={event}
      initial={page}
      saving={updatePage.isPending}
      onSave={(draft) => updatePage.mutate(draft)}
      onBack={() => router.push(`/events/${id}/pages`)}
    />
  );
}
