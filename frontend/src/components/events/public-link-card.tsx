"use client";

import { CopyIcon, ExternalLinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { useMe } from "@/hooks/use-auth";
import { useCurrentEvent, useRegistrationClosed } from "@/hooks/use-events";
import { eventPath } from "@/lib/public-events";
import type { OrgEvent } from "@/types/event";

// The public link of a published event, and the switch that stops or
// restarts registrations without taking the page down.
export function PublicLinkCard() {
  const { data: event } = useCurrentEvent();
  const { data: me } = useMe();
  if (event?.status !== "PUBLISHED" || !me) {
    return null;
  }
  return <LiveEvent event={event} path={eventPath(me.slug, event.slug)} />;
}

function LiveEvent({ event, path }: { event: OrgEvent; path: string }) {
  const setClosed = useRegistrationClosed(event.id);
  // Only rendered in the browser, once the event has loaded.
  const url = `${window.location.origin}${path}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    toast.add({ type: "success", title: "Link copied" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your event is live</CardTitle>
        <CardDescription>
          {event.registrationClosed
            ? "Registrations are closed. The page stays up."
            : "Anyone with the link can view the page and register."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-2">
        <code className="mr-auto truncate rounded-md bg-muted px-2.5 py-1.5 text-sm">
          {url}
        </code>
        <Button variant="outline" onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          Copy link
        </Button>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={path} target="_blank" rel="noreferrer" />}
        >
          <ExternalLinkIcon data-icon="inline-start" />
          Open
        </Button>
        <Button
          variant={event.registrationClosed ? "default" : "outline"}
          disabled={setClosed.isPending}
          onClick={() => setClosed.mutate(!event.registrationClosed)}
        >
          {setClosed.isPending && <Spinner data-icon="inline-start" />}
          {event.registrationClosed
            ? "Reopen registrations"
            : "Close registrations"}
        </Button>
      </CardContent>
    </Card>
  );
}
