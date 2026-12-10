"use client";

import { Controller, type Control } from "react-hook-form";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ticketTypeLabel } from "@/lib/tickets";
import type { TicketCategory } from "@/types/event";
import type { RegistrationInput } from "@/types/form";

// Ticket types as choice cards with the seats left. Sold-out ones can't be
// picked.
export function TicketField({
  control,
  tickets,
}: {
  control: Control<RegistrationInput>;
  tickets: TicketCategory[];
}) {
  return (
    <Controller
      name="ticketId"
      control={control}
      render={({ field, fieldState }) => (
        <FieldSet data-invalid={fieldState.invalid}>
          <FieldLegend>Your ticket</FieldLegend>
          <RadioGroup value={field.value} onValueChange={field.onChange}>
            {tickets.map((ticket) => (
              <FieldLabel key={ticket.id} htmlFor={`ticket-${ticket.id}`}>
                <Field
                  orientation="horizontal"
                  data-disabled={ticket.seatsLeft === 0}
                >
                  <RadioGroupItem
                    value={ticket.id}
                    id={`ticket-${ticket.id}`}
                    disabled={ticket.seatsLeft === 0}
                  />
                  <FieldContent>
                    <FieldTitle>{ticket.name}</FieldTitle>
                    {ticket.description && (
                      <FieldDescription>{ticket.description}</FieldDescription>
                    )}
                  </FieldContent>
                  <span className="text-sm whitespace-nowrap text-muted-foreground">
                    {ticketTypeLabel(ticket.type)} ·{" "}
                    {ticket.seatsLeft === 0
                      ? "Sold out"
                      : `${ticket.seatsLeft} left`}
                  </span>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
}
