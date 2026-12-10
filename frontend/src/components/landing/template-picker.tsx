"use client";

import { PlusIcon } from "lucide-react";
import {
  blankPage,
  templatePages,
} from "@/components/landing/landing-templates";
import { DeletePageButton } from "@/components/landing/delete-page-button";
import { PagePreview } from "@/components/landing/page-preview";
import { Button } from "@/components/ui/button";
import { useEvents } from "@/hooks/use-events";
import { usePages } from "@/hooks/use-pages";
import type { OrgEvent } from "@/types/event";
import type { PageDraft, SavedPage } from "@/types/landing";

interface TemplatePickerProps {
  event: OrgEvent;
  onPick: (page: PageDraft) => void;
}

export function TemplatePicker({ event, onPick }: TemplatePickerProps) {
  const { data: pages = [] } = usePages();
  const { data: events = [] } = useEvents();
  const eventName = (id: string) =>
    events.find((other) => other.id === id)?.name ?? "";

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Choose a template
          </h1>
          <p className="text-sm text-muted-foreground">
            Every block stays editable.
          </p>
        </div>
        <Button
          onClick={() =>
            onPick({ name: "Untitled page", content: blankPage(event) })
          }
        >
          <PlusIcon data-icon="inline-start" />
          Create your own
        </Button>
      </div>

      {pages.length > 0 && (
        <TemplateGroup
          title="Your pages"
          description="Start from a copy of a page you saved."
        >
          {pages.map((page) => (
            <TemplateCard
              key={page.id}
              title={page.name}
              description={eventName(page.eventId)}
              page={{ name: `Copy of ${page.name}`, content: page.content }}
              saved={page}
              event={event}
              onPick={onPick}
            />
          ))}
        </TemplateGroup>
      )}

      <TemplateGroup
        title="LaunchPad templates"
        description="Replace the sample text and photos."
      >
        {templatePages(event).map((template) => (
          <TemplateCard
            key={template.name}
            title={template.name}
            description={template.description}
            page={template}
            event={event}
            onPick={onPick}
          />
        ))}
      </TemplateGroup>
    </div>
  );
}

function TemplateGroup({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

interface TemplateCardProps {
  title: string;
  description: string;
  page: PageDraft;
  event: OrgEvent;
  saved?: SavedPage;
  onPick: (page: PageDraft) => void;
}

function TemplateCard({
  title,
  description,
  page,
  event,
  onPick,
  saved,
}: TemplateCardProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs">
      <PagePreview event={event} content={page.content} />
      <div className="flex flex-1 items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{title}</p>
          <p className="truncate text-sm text-muted-foreground">
            {description}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => onPick(page)}>
          Use
        </Button>
        {saved && <DeletePageButton page={saved} />}
      </div>
    </div>
  );
}
