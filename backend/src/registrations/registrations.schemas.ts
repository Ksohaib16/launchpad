import { z } from 'zod';
import { email, phone, PHONE } from '../common/schemas.js';
import { schemaIssuesError } from '../common/validation-error.js';
import type { FormField } from '../events/events.schemas.js';

const REQUIRED = 'This question is required';
const NUMBER = /^-?\d+(\.\d+)?$/;

// What everyone fills in. The answers to the event's own questions are
// checked against those questions in `answerIssues`.
export const registerSchema = z.object({
  ticketId: z.uuid(),
  name: z.string().trim().min(1).max(150),
  email,
  phone,
  answers: z.record(
    z.string().max(50),
    z.union([z.string().trim().max(5000), z.array(z.string().max(100))]),
  ),
});
export type RegisterDto = z.infer<typeof registerSchema>;

// The same rules as the register page, per question type.
function lengthRule({ min, max }: FormField) {
  let rule = z.string();
  if (min !== null) rule = rule.min(min, `Use at least ${min} characters`);
  if (max !== null) rule = rule.max(max, `Use at most ${max} characters`);
  return rule;
}

function numberRule({ min, max }: FormField) {
  return z
    .string()
    .regex(NUMBER, 'Enter a number')
    .refine((value) => min === null || Number(value) >= min, `Minimum ${min}`)
    .refine((value) => max === null || Number(value) <= max, `Maximum ${max}`);
}

const choiceRule = ({ options }: FormField) =>
  z.enum(options, 'Pick an option');

const RULES: Record<
  Exclude<FormField['type'], 'checkboxes'>,
  (field: FormField) => z.ZodType<string, string>
> = {
  short_text: lengthRule,
  long_text: lengthRule,
  email: () => z.email('Enter a valid email'),
  phone: () => z.string().regex(PHONE, 'Enter a valid phone number'),
  number: numberRule,
  date: () => z.iso.date('Enter a date'),
  dropdown: choiceRule,
  radio: choiceRule,
};

function answerSchema(field: FormField) {
  if (field.type === 'checkboxes') {
    const picked = z.array(
      z.enum(field.options, 'Pick an option'),
      'Pick at least one',
    );
    return field.required
      ? picked.min(1, 'Pick at least one')
      : picked.optional();
  }
  const rule = RULES[field.type](field);
  return field.required
    ? z.string(REQUIRED).min(1, REQUIRED).pipe(rule)
    : z.union([z.literal(''), rule]).optional();
}

// Checks each answer against its question, and returns the answers. Answers
// to questions the event doesn't have are dropped.
export function checkAnswers(
  fields: FormField[],
  answers: RegisterDto['answers'],
) {
  const schema = z.object(
    Object.fromEntries(fields.map((field) => [field.id, answerSchema(field)])),
  );
  const result = schema.safeParse(answers);
  if (!result.success) {
    throw schemaIssuesError(result.error.issues, ['answers']);
  }
  return result.data;
}
