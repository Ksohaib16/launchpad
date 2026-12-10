"use client";

import { DownloadIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TicketCategory } from "@/types/event";
import type { ParticipantFilters } from "@/types/participant";

export function ParticipantsFilters({
  filters,
  tickets,
  csvUrl,
  onChange,
}: {
  filters: ParticipantFilters;
  tickets: TicketCategory[];
  csvUrl: string;
  onChange: (filters: ParticipantFilters) => void;
}) {
  const set = (change: Partial<ParticipantFilters>) =>
    onChange({ ...filters, ...change });
  const ticketItems = [
    { value: "", label: "All tickets" },
    ...tickets.map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="w-full sm:w-72">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search name, email or phone"
          aria-label="Search participants"
          value={filters.search}
          onChange={(event) => set({ search: event.target.value })}
        />
      </InputGroup>
      <Select
        items={ticketItems}
        value={filters.ticketId}
        onValueChange={(ticketId) => set({ ticketId: ticketId ?? "" })}
      >
        <SelectTrigger aria-label="Ticket" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ticketItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Input
          type="date"
          aria-label="Registered from"
          className="w-auto"
          value={filters.from}
          max={filters.to || undefined}
          onChange={(event) => set({ from: event.target.value })}
        />
        to
        <Input
          type="date"
          aria-label="Registered until"
          className="w-auto"
          value={filters.to}
          min={filters.from || undefined}
          onChange={(event) => set({ to: event.target.value })}
        />
      </div>
      <Button
        variant="outline"
        className="sm:ml-auto"
        nativeButton={false}
        render={<a href={csvUrl} download />}
      >
        <DownloadIcon data-icon="inline-start" />
        Export CSV
      </Button>
    </div>
  );
}
