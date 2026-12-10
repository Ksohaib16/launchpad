"use client";

import { DownloadIcon, ListFilterIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TicketCategory } from "@/types/event";
import type { ParticipantFilters } from "@/types/participant";

const CHECK_IN_ITEMS: Item<ParticipantFilters["checkedIn"]>[] = [
  { value: "", label: "Everyone" },
  { value: "yes", label: "Checked in" },
  { value: "no", label: "Not checked in" },
];

const hasFilters = ({ ticketId, checkedIn, from, to }: ParticipantFilters) =>
  Boolean(ticketId || checkedIn || from || to);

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
    <div className="flex items-center gap-2">
      <InputGroup className="flex-1 sm:max-w-80">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search"
          aria-label="Search participants"
          value={filters.search}
          onChange={(event) => set({ search: event.target.value })}
        />
      </InputGroup>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Filters"
              className="relative"
            />
          }
        >
          <ListFilterIcon />
          {hasFilters(filters) && (
            <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-primary" />
          )}
        </PopoverTrigger>
        <PopoverContent align="end" className="flex w-72 flex-col gap-4">
          <FilterSelect
            label="Ticket"
            items={ticketItems}
            value={filters.ticketId}
            onChange={(ticketId) => set({ ticketId })}
          />
          <FilterSelect
            label="Check-in"
            items={CHECK_IN_ITEMS}
            value={filters.checkedIn}
            onChange={(checkedIn) => set({ checkedIn })}
          />
          <DateFilter
            label="Registered from"
            value={filters.from}
            max={filters.to}
            onChange={(from) => set({ from })}
          />
          <DateFilter
            label="Registered until"
            value={filters.to}
            min={filters.from}
            onChange={(to) => set({ to })}
          />
        </PopoverContent>
      </Popover>
      <Button
        variant="outline"
        size="icon"
        aria-label="Export CSV"
        title="Export CSV"
        nativeButton={false}
        render={<a href={csvUrl} download />}
      >
        <DownloadIcon />
      </Button>
    </div>
  );
}

function DateFilter({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Input
        type="date"
        value={value}
        // Empty means no limit, so "from" can't come after "until".
        min={min || undefined}
        max={max || undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

interface Item<Value> {
  value: Value;
  label: string;
}

// Generic so each filter keeps its own value type, like "" | "yes" | "no".
function FilterSelect<Value extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Item<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(picked) => {
          if (picked !== null) onChange(picked);
        }}
      >
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
