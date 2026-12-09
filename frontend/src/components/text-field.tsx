"use client";

import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { PasswordInput } from "@/components/password-input";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface TextFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  type?: "text" | "email" | "tel" | "password" | "date" | "time";
  autoComplete?: string;
  placeholder?: string;
  description?: string;
  multiline?: boolean;
  optional?: boolean;
  min?: string;
}

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  autoComplete,
  placeholder,
  description,
  multiline,
  optional,
  min,
}: TextFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => {
        const inputProps = {
          ...field,
          value: field.value ?? "",
          id: name,
          autoComplete,
          placeholder,
          "aria-invalid": fieldState.invalid,
        };

        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={name}>
              {label}
              {optional && (
                <span className="font-normal text-muted-foreground">
                  Optional
                </span>
              )}
            </FieldLabel>
            {multiline ? (
              <Textarea
                {...inputProps}
              />
            ) : type === "password" ? (
              <PasswordInput
                {...inputProps}
                placeholder={placeholder ?? "••••••••"}
              />
            ) : (
              <Input
                {...inputProps}
                type={type}
                min={min}
              />
            )}
            {description && <FieldDescription>{description}</FieldDescription>}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
