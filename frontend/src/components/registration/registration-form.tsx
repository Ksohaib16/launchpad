"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control } from "react-hook-form";
import { CheckboxesField, RadioField } from "@/components/choice-field";
import { SelectField } from "@/components/select-field";
import {
  TicketField,
  type TicketOption,
} from "@/components/registration/ticket-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { registrationSchema } from "@/schemas/form.schema";
import type { FormField, RegistrationInput } from "@/types/form";

interface RegistrationFormProps {
  tickets: TicketOption[];
  fields: FormField[];
  onSubmit: (input: RegistrationInput) => void;
}

export function RegistrationForm({
  tickets,
  fields,
  onSubmit,
}: RegistrationFormProps) {
  const form = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema(fields, tickets.length > 0)),
    defaultValues: {
      // With one ticket type there is nothing to pick.
      ticketId: tickets.length === 1 ? tickets[0].id : "",
      name: "",
      email: "",
      phone: "",
      answers: Object.fromEntries(
        fields.map((field) => [
          field.id,
          field.type === "checkboxes" ? [] : "",
        ]),
      ),
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex flex-col gap-8"
      noValidate
    >
      {tickets.length > 1 && (
        <>
          <TicketField control={form.control} tickets={tickets} />
          <FieldSeparator />
        </>
      )}

      <FieldSet>
        <FieldLegend>Your details</FieldLegend>
        <FieldDescription>
          We&apos;ll send your confirmation to this email.
        </FieldDescription>
        <FieldGroup>
          <TextField
            control={form.control}
            name="name"
            label="Full name"
            autoComplete="name"
          />
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <TextField
              control={form.control}
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
            />
            <TextField
              control={form.control}
              name="phone"
              label="Phone"
              type="tel"
              autoComplete="tel"
            />
          </FieldGroup>
        </FieldGroup>
      </FieldSet>

      {fields.length > 0 && (
        <>
          <FieldSeparator />
          <FieldSet>
            <FieldLegend>A few questions</FieldLegend>
            <FieldDescription>From the organizer.</FieldDescription>
            <FieldGroup>
              {fields.map((field) => (
                <Question key={field.id} control={form.control} field={field} />
              ))}
            </FieldGroup>
          </FieldSet>
        </>
      )}

      <Button type="submit" size="xl" className="w-full">
        Register
      </Button>
    </form>
  );
}

const INPUT_TYPES = {
  short_text: "text",
  email: "email",
  phone: "tel",
  number: "number",
  date: "date",
} as const;

function Question({
  control,
  field,
}: {
  control: Control<RegistrationInput>;
  field: FormField;
}) {
  const name = `answers.${field.id}` as const;
  const label = field.label;

  if (field.type === "long_text") {
    return (
      <TextField
        control={control}
        name={name}
        label={label}
        optional={!field.required}
        multiline
      />
    );
  }
  if (field.type === "dropdown") {
    const options = field.options.map((option) => ({
      value: option,
      label: option,
    }));
    return (
      <SelectField
        control={control}
        name={name}
        label={label}
        options={options}
        placeholder="Choose one"
        optional={!field.required}
      />
    );
  }
  if (field.type === "radio") {
    return (
      <RadioField
        control={control}
        name={name}
        label={label}
        options={field.options}
        optional={!field.required}
      />
    );
  }
  if (field.type === "checkboxes") {
    return (
      <CheckboxesField
        control={control}
        name={name}
        label={label}
        options={field.options}
        optional={!field.required}
      />
    );
  }
  return (
    <TextField
      control={control}
      name={name}
      label={label}
      type={INPUT_TYPES[field.type]}
      optional={!field.required}
    />
  );
}
