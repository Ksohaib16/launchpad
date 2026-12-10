"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import {
  useFieldArray,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { EditorHeader } from "@/components/editor-header";
import { FormAlert } from "@/components/form-alert";
import { ListItemActions } from "@/components/list-item-actions";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { useDraftEvent, useSaveTickets } from "@/hooks/use-events";
import { showServerErrors } from "@/lib/form-errors";
import {
  newTicket,
  TICKET_TYPES,
  toTicketsInput,
  toTicketsPayload,
} from "@/lib/tickets";
import { ticketsFormSchema, type TicketsInput } from "@/schemas/ticket.schema";
import type { OrgEvent } from "@/types/event";

export function TicketEditor() {
  const event = useDraftEvent();
  return event ? (
    <TicketsForm event={event} />
  ) : (
    <Skeleton className="h-96 rounded-xl" />
  );
}

function TicketsForm({ event }: { event: OrgEvent }) {
  const form = useForm<TicketsInput>({
    resolver: zodResolver(ticketsFormSchema(event)),
    defaultValues: toTicketsInput(event),
  });
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "tickets",
  });
  const saveTickets = useSaveTickets(event.id);
  const takenById = new Map(event.tickets.map(({ id, taken }) => [id, taken]));

  const save = form.handleSubmit((input) =>
    saveTickets.mutate(toTicketsPayload(input), {
      onError: (error) => showServerErrors(form, error),
    }),
  );

  return (
    <div className="flex flex-col gap-6">
      <EditorHeader
        event={event}
        title="Tickets"
        description="The ticket types people pick when they register."
        saveLabel="Save tickets"
        saving={saveTickets.isPending}
        onSave={save}
      />
      <FormAlert message={form.formState.errors.root?.message} />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          {fields.map((item, index) => (
            <TicketCard
              key={item.id}
              control={form.control}
              index={index}
              takenById={takenById}
              count={fields.length}
              onMove={(to) => move(index, to)}
              onRemove={() => remove(index)}
            />
          ))}
          <Button variant="outline" onClick={() => append(newTicket())}>
            <PlusIcon data-icon="inline-start" />
            Add ticket type
          </Button>
        </div>
        <LimitsCard control={form.control} />
      </div>
    </div>
  );
}

interface TicketCardProps {
  control: Control<TicketsInput>;
  index: number;
  takenById: Map<string, number>;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}

function TicketCard({
  control,
  index,
  takenById,
  count,
  onMove,
  onRemove,
}: TicketCardProps) {
  // Seats people already took, for a ticket type that is already saved.
  const id = useWatch({ control, name: `tickets.${index}.id` });
  const taken = id ? (takenById.get(id) ?? 0) : 0;

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-1">
          <p className="mr-auto text-sm font-medium">
            Ticket type {index + 1}
            {taken > 0 && (
              <span className="font-normal text-muted-foreground">
                {" "}
                · {taken} taken
              </span>
            )}
          </p>
          {/* An event needs at least one ticket type. */}
          <ListItemActions
            index={index}
            count={count}
            removeLabel="Remove ticket type"
            removable={count > 1}
            onMove={onMove}
            onRemove={onRemove}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem_8rem]">
          <TextField
            control={control}
            name={`tickets.${index}.name`}
            label="Name"
            placeholder="General"
          />
          <SelectField
            control={control}
            name={`tickets.${index}.type`}
            label="Type"
            options={TICKET_TYPES}
          />
          <TextField
            control={control}
            name={`tickets.${index}.seats`}
            label="Seats"
            type="number"
            min="1"
          />
        </div>
        <TextField
          control={control}
          name={`tickets.${index}.description`}
          label="Description"
          placeholder="Entry to all talks"
          optional
        />
      </CardContent>
    </Card>
  );
}

function LimitsCard({ control }: { control: Control<TicketsInput> }) {
  return (
    <Card className="lg:sticky lg:top-6">
      <CardHeader>
        <CardTitle>Limits</CardTitle>
        <CardDescription>
          Registration stops by itself when the event is full or closes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <TextField
            control={control}
            name="capacity"
            label="Max people for the event"
            type="number"
            min="1"
            description="Empty: only each ticket type's seats count."
            optional
          />
          <TextField
            control={control}
            name="registrationOpensAt"
            label="Registration opens"
            type="datetime-local"
            description="Empty: as soon as you publish. Must be before the event starts."
            optional
          />
          <TextField
            control={control}
            name="registrationClosesAt"
            label="Registration closes"
            type="datetime-local"
            description="Empty: when the event starts. Must be by the time it ends."
            optional
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
