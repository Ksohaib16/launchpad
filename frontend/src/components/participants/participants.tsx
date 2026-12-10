"use client";

import { SearchXIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { ParticipantDetails } from "@/components/participants/participant-details";
import { ParticipantsFilters } from "@/components/participants/participants-filters";
import { ParticipantsTable } from "@/components/participants/participants-table";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCurrentEvent } from "@/hooks/use-events";
import { useParticipants } from "@/hooks/use-participants";
import { participantsCsvUrl } from "@/services/participant.service";
import type { Participant, ParticipantFilters } from "@/types/participant";

const NO_FILTERS: ParticipantFilters = {
  search: "",
  ticketId: "",
  from: "",
  to: "",
};

export function Participants() {
  const { data: event } = useCurrentEvent();
  const [filters, setFilters] = useState(NO_FILTERS);
  const query = useDebouncedValue(filters);
  const [open, setOpen] = useState<Participant | null>(null);

  if (!event) {
    return <Skeleton className="h-96 rounded-xl" />;
  }
  if (event.registrations === 0) {
    return (
      <Empty className="rounded-xl border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UsersIcon />
          </EmptyMedia>
          <EmptyTitle>No registrations yet</EmptyTitle>
          <EmptyDescription>
            People who register on your event page show up here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ParticipantsFilters
        filters={filters}
        tickets={event.tickets}
        csvUrl={participantsCsvUrl(event.id, query)}
        onChange={setFilters}
      />
      <ParticipantsResults
        eventId={event.id}
        filters={query}
        onClear={() => setFilters(NO_FILTERS)}
        onOpen={setOpen}
      />
      <ParticipantDetails participant={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function ParticipantsResults({
  eventId,
  filters,
  onClear,
  onOpen,
}: {
  eventId: string;
  filters: ParticipantFilters;
  onClear: () => void;
  onOpen: (participant: Participant) => void;
}) {
  const { data: participants, error } = useParticipants(eventId, filters);

  if (error) {
    throw error;
  }
  if (!participants) {
    return <Skeleton className="h-64 rounded-xl" />;
  }
  if (participants.length === 0) {
    return (
      <Empty className="rounded-xl border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>No one matches</EmptyTitle>
          <EmptyDescription>Try another search or date range.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        {participants.length}{" "}
        {participants.length === 1 ? "participant" : "participants"}
      </p>
      <ParticipantsTable participants={participants} onOpen={onOpen} />
    </div>
  );
}
