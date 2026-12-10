import { z } from "zod";
import { hasOptions } from "@/lib/form";
import type { FieldType, FormField } from "@/types/form";

// The form builder: the same rules the server checks.
export const formBuilderSchema = z.object({
  fields: z.array(
    z
      .object({
        id: z.string(),
        type: z.custom<FieldType>(),
        label: z.string().trim().min(1, "Enter a question").max(200),
        required: z.boolean(),
        options: z.array(z.string()),
        min: z.number().int().nullable(),
        max: z.number().int().nullable(),
      })
      .refine(
        (field) =>
          !hasOptions(field.type) ||
          field.options.some((option) => option.trim()),
        { path: ["options"], message: "Add at least one option" },
      )
      .refine(
        (field) =>
          field.min === null || field.max === null || field.min <= field.max,
        { path: ["max"], message: "Max must be at least the min" },
      ),
  ),
});

export type FormBuilderInput = z.infer<typeof formBuilderSchema>;

const NUMBER = /^-?\d+(\.\d+)?$/;
const PHONE = /^\+?[0-9 -]{7,20}$/;

function lengthRule({ min, max }: FormField) {
  let rule = z.string();
  if (min !== null) rule = rule.min(min, `Use at least ${min} characters`);
  if (max !== null) rule = rule.max(max, `Use at most ${max} characters`);
  return rule;
}

function numberRule({ min, max }: FormField) {
  return z
    .string()
    .regex(NUMBER, "Enter a number")
    .refine((value) => min === null || Number(value) >= min, `Minimum ${min}`)
    .refine((value) => max === null || Number(value) <= max, `Maximum ${max}`);
}

function choiceRule({ options }: FormField) {
  return z
    .string()
    .refine((value) => options.includes(value), "Pick an option");
}

const RULES: Record<
  Exclude<FieldType, "checkboxes">,
  (field: FormField) => z.ZodType<string, string>
> = {
  short_text: lengthRule,
  long_text: lengthRule,
  email: () => z.email("Enter a valid email"),
  phone: () => z.string().regex(PHONE, "Enter a valid phone number"),
  number: numberRule,
  date: () => z.iso.date("Enter a date"),
  dropdown: choiceRule,
  radio: choiceRule,
};

function answerSchema(field: FormField) {
  if (field.type === "checkboxes") {
    const picked = z.array(z.string());
    return field.required ? picked.min(1, "Pick at least one") : picked;
  }
  const rule = RULES[field.type](field);
  return field.required
    ? z.string().trim().min(1, "This question is required").pipe(rule)
    : z.union([z.literal(""), rule]);
}

// The register page's rules: a ticket when there are any to pick, the fixed
// fields, then each extra question.
export function registrationSchema(fields: FormField[], hasTickets: boolean) {
  return z.object({
    ticketId: hasTickets ? z.string().min(1, "Pick a ticket") : z.string(),
    name: z.string().trim().min(1, "Enter your name").max(150),
    email: z.email("Enter a valid email"),
    phone: z.string().trim().regex(PHONE, "Enter a valid phone number"),
    answers: z.object(
      Object.fromEntries(
        fields.map((field) => [field.id, answerSchema(field)]),
      ),
    ),
  });
}
