"use client";

import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { OptionalTag } from "@/components/optional-tag";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface ChoiceFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  options: string[];
  optional?: boolean;
}

// Options are shown as shadcn "choice cards": a Field inside a FieldLabel, so
// the whole card is clickable and highlights when picked.
const OPTIONS_GRID = "grid gap-2 sm:grid-cols-2";

export function RadioField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  optional,
}: ChoiceFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FieldSet data-invalid={fieldState.invalid}>
          <Legend label={label} optional={optional} />
          <RadioGroup
            value={field.value}
            onValueChange={field.onChange}
            className={OPTIONS_GRID}
          >
            {options.map((option) => (
              <ChoiceCard key={option} id={`${name}-${option}`} label={option}>
                <RadioGroupItem value={option} id={`${name}-${option}`} />
              </ChoiceCard>
            ))}
          </RadioGroup>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </FieldSet>
      )}
    />
  );
}

export function CheckboxesField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  optional,
}: ChoiceFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const picked: string[] = field.value ?? [];
        const toggle = (option: string, checked: boolean) =>
          field.onChange(
            checked
              ? [...picked, option]
              : picked.filter((value) => value !== option),
          );

        return (
          <FieldSet data-invalid={fieldState.invalid}>
            <Legend label={label} optional={optional} />
            <div className={OPTIONS_GRID}>
              {options.map((option) => (
                <ChoiceCard
                  key={option}
                  id={`${name}-${option}`}
                  label={option}
                >
                  <Checkbox
                    id={`${name}-${option}`}
                    checked={picked.includes(option)}
                    onCheckedChange={(checked) => toggle(option, checked)}
                  />
                </ChoiceCard>
              ))}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldSet>
        );
      }}
    />
  );
}

function ChoiceCard({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <FieldLabel htmlFor={id}>
      <Field orientation="horizontal">
        {children}
        <FieldTitle>{label}</FieldTitle>
      </Field>
    </FieldLabel>
  );
}

function Legend({ label, optional }: { label: string; optional?: boolean }) {
  return (
    <FieldLegend variant="label">
      {/* A legend isn't a flex row like a label, so it needs the space. */}
      {label} {optional && <OptionalTag />}
    </FieldLegend>
  );
}
