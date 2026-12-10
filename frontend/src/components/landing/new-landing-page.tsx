"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { BuilderHeader } from "@/components/landing/builder-header";
import { PageEditor } from "@/components/landing/landing-builder";
import { TemplatePicker } from "@/components/landing/template-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentEvent } from "@/hooks/use-events";
import { useCreatePage } from "@/hooks/use-pages";
import type { PageDraft } from "@/types/landing";

// Pick a starting point, then edit it. The first Save creates the page.
export function NewLandingPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data: event } = useCurrentEvent();
  const [draft, setDraft] = useState<PageDraft | null>(null);
  const createPage = useCreatePage(id);

  if (!event) {
    return <Skeleton className="h-svh rounded-none" />;
  }

  if (!draft) {
    return (
      <div className="flex h-svh flex-col">
        <BuilderHeader onBack={() => router.push(`/events/${id}/pages`)}>
          <p className="text-sm font-medium">New landing page</p>
        </BuilderHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <TemplatePicker event={event} onPick={setDraft} />
        </div>
      </div>
    );
  }

  // Back from a page that was never saved returns to the templates.
  return (
    <PageEditor
      event={event}
      initial={draft}
      saving={createPage.isPending}
      onSave={(page) => createPage.mutate(page)}
      onBack={() => setDraft(null)}
    />
  );
}
