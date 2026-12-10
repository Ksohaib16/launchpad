import type { FieldType, FormField } from "@/types/form";

export const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Single choice" },
  { value: "checkboxes", label: "Checkboxes" },
];

export function hasOptions(type: FieldType) {
  return type === "dropdown" || type === "radio" || type === "checkboxes";
}

// Question types where min and max apply: a number's range, or a length.
export function hasLimits(type: FieldType) {
  return type === "short_text" || type === "long_text" || type === "number";
}

export function newField(): FormField {
  return {
    id: crypto.randomUUID(),
    type: "short_text",
    label: "New question",
    required: false,
    options: [],
    min: null,
    max: null,
  };
}

export function withCleanOptions(field: FormField): FormField {
  return {
    ...field,
    options: field.options.map((option) => option.trim()).filter(Boolean),
  };
}
