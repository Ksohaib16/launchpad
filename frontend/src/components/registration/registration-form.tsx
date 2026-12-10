"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Control } from "react-hook-form";
import { CheckboxesField, RadioField } from "@/components/choice-field";
import { FormAlert } from "@/components/form-alert";
import { SelectField } from "@/components/select-field";
import { TicketField } from "@/components/registration/ticket-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "@/components/ui/field";
import { showServerErrors } from "@/lib/form-errors";
import { registrationSchema } from "@/schemas/form.schema";
import type { TicketCategory } from "@/types/event";
import type { FormField, RegistrationInput } from "@/types/form";

// Returns a promise when it saves, so the form can wait and show its errors.
export type SubmitRegistration = (input: RegistrationInput) => unknown;

interface RegistrationFormProps {
  tickets: TicketCategory[];
  fields: FormField[];
  onSubmit: SubmitRegistration;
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

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      // The server's reasons show on their fields, or above the button.
      showServerErrors(form, error as Error);
    }
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-8" noValidate>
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

      <FormAlert message={form.formState.errors.root?.message} />
      <Button
        type="submit"
        size="xl"
        className="w-full"
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting && <Spinner data-icon="inline-start" />}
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
