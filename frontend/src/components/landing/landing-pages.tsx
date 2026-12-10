"use client";

import { formatDistanceToNow } from "date-fns";
import { LayoutTemplateIcon, LockIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { BackLink } from "@/components/back-link";
import { EmptyState } from "@/components/empty-state";
import { DeletePageButton } from "@/components/landing/delete-page-button";
import { PagePreview } from "@/components/landing/page-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { useMakeCurrentPage, usePages } from "@/hooks/use-pages";
import { isLivePage } from "@/lib/events";
import type { OrgEvent } from "@/types/event";
import type { SavedPage } from "@/types/landing";

export function LandingPages() {
  const { data: event } = useCurrentEvent();
  const { data: pages } = usePages();

  if (!event || !pages) {
    return <Skeleton className="h-80 rounded-xl" />;
  }
  const eventPages = pages.filter((page) => page.eventId === event.id);

  return (
    <section className="flex flex-col gap-6">
      <BackLink href={`/events/${event.id}`}>{event.name}</BackLink>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Landing pages
          </h1>
          <p className="text-sm text-muted-foreground">
            The current page is the one people see.
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href={`/events/${event.id}/pages/new`} />}
        >
          <PlusIcon data-icon="inline-start" />
          New page
        </Button>
      </div>
      {eventPages.length === 0 ? (
        <EmptyState
          icon={<LayoutTemplateIcon />}
          title="No pages yet"
          description="Create one to get started."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {eventPages.map((page) => (
            <PageCard key={page.id} event={event} page={page} />
          ))}
        </div>
      )}
    </section>
  );
}

function PageCard({ event, page }: { event: OrgEvent; page: SavedPage }) {
  const current = event.currentPageId === page.id;
  const live = isLivePage(event, page.id);

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs">
      <PagePreview event={event} content={page.content} />
      <div className="flex flex-col gap-3 p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate font-medium">{page.name}</p>
            {current && <Badge>{live ? "Live" : "Current"}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">
            Saved {formatDistanceToNow(page.updatedAt, { addSuffix: true })}
          </p>
        </div>
        {live ? (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <LockIcon className="size-4" />
            Unpublish the event to edit this page.
          </p>
        ) : (
          <PageActions event={event} page={page} current={current} />
        )}
      </div>
    </div>
  );
}

function PageActions({
  event,
  page,
  current,
}: {
  event: OrgEvent;
  page: SavedPage;
  current: boolean;
}) {
  const makeCurrent = useMakeCurrentPage();

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href={`/events/${event.id}/pages/${page.id}`} />}
      >
        Edit
      </Button>
      {!current && (
        // The live page can only change while the event is a draft.
        <Button
          variant="outline"
          size="sm"
          disabled={event.lockedReason !== null || makeCurrent.isPending}
          onClick={() => makeCurrent.mutate(page.id)}
        >
          Make current
        </Button>
      )}
      <DeletePageButton page={page} className="ml-auto" />
    </div>
  );
}
