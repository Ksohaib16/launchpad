import type { FormField } from '../events/events.schemas.js';

interface CsvRegistration {
  code: string;
  name: string;
  email: string;
  phone: string;
  ticket: { name: string };
  createdAt: Date;
  checkedInAt: Date | null;
  answers: unknown;
  questions: unknown;
}

// Escape a leading = + - @ so Excel doesn't run it as a formula.
function cell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

// Old questions too, current ones first.
function questionColumns(fields: FormField[], rows: CsvRegistration[]) {
  const columns = new Map<string, string>();
  const asked = rows.flatMap((row) => row.questions as FormField[]);
  for (const { id, label } of [...fields, ...asked]) {
    if (!columns.has(id)) {
      columns.set(id, label);
    }
  }
  return columns;
}

// Makes Excel read the file as UTF-8.
const BOM = '\uFEFF';

type Answer = string | string[] | undefined;

function answerText(answer: Answer) {
  return Array.isArray(answer) ? answer.join('; ') : (answer ?? '');
}

export function participantsCsv(
  fields: FormField[],
  rows: CsvRegistration[],
  formatDate: (date: Date) => string,
) {
  const columns = questionColumns(fields, rows);
  const header = [
    'Registration ID',
    'Name',
    'Email',
    'Phone',
    'Ticket',
    'Registered at',
    'Checked in at',
    ...columns.values(),
  ];
  const lines = rows.map((row) => {
    const answers = row.answers as Record<string, Answer>;
    return [
      row.code,
      row.name,
      row.email,
      row.phone,
      row.ticket.name,
      formatDate(row.createdAt),
      row.checkedInAt ? formatDate(row.checkedInAt) : '',
      ...[...columns.keys()].map((id) => answerText(answers[id])),
    ];
  });
  return (
    BOM +
    [header, ...lines].map((line) => line.map(cell).join(',')).join('\r\n')
  );
}
