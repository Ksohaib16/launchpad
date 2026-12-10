import { BackLink } from "@/components/back-link";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { OrgEvent } from "@/types/event";

interface EditorHeaderProps {
  event: OrgEvent;
  title: string;
  description: string;
  saveLabel: string;
  saving: boolean;
  onSave: () => void;
}

// The top of a page that edits part of an event: a link back to the event,
// the title, and the Save button.
export function EditorHeader({
  event,
  title,
  description,
  saveLabel,
  saving,
  onSave,
}: EditorHeaderProps) {
  return (
    <>
      <BackLink href={`/events/${event.id}`}>{event.name}</BackLink>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Button disabled={saving} onClick={onSave}>
          {saving && <Spinner data-icon="inline-start" />}
          {saveLabel}
        </Button>
      </div>
    </>
  );
}
