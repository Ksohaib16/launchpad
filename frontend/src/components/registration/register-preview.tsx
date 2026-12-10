"use client";

import { useRouter } from "next/navigation";
import { BuilderHeader } from "@/components/landing/builder-header";
import { DEFAULT_THEME } from "@/components/landing/landing-templates";
import { RegisterPage } from "@/components/registration/register-page";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentEvent } from "@/hooks/use-events";
import { usePages } from "@/hooks/use-pages";

export function RegisterPreview() {
  const router = useRouter();
  const { data: event } = useCurrentEvent();
  const { data: pages } = usePages();

  if (!event || !pages) {
    return <Skeleton className="h-svh rounded-none" />;
  }
  const page = pages.find((saved) => saved.id === event.currentPageId);

  return (
    <div className="flex h-svh flex-col">
      <BuilderHeader onBack={() => router.push(`/events/${event.id}/preview`)}>
        <p className="text-sm font-medium">Preview</p>
        <p className="truncate text-sm text-muted-foreground">
          The register page. Nothing is saved here.
        </p>
      </BuilderHeader>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <RegisterPage
          event={event}
          theme={page?.content.root.props ?? DEFAULT_THEME}
          preview
          onSubmit={() =>
            toast.add({
              type: "success",
              title: "This is a preview",
              description: "Registrations open once the event is published.",
            })
          }
        />
      </div>
    </div>
  );
}
