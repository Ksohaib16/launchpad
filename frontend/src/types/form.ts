export type FieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "date"
  | "dropdown"
  | "radio"
  | "checkboxes";

// An extra question on an event's registration form. Name, email and phone
// are always asked, so they are not stored here. min and max are a number's
// range, or a text answer's length.
export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  options: string[];
  min: number | null;
  max: number | null;
}

export interface RegistrationInput {
  ticketId: string;
  name: string;
  email: string;
  phone: string;
  answers: Record<string, string | string[]>;
}

// What the server returns once someone is registered.
export interface Registration {
  // The short registration ID, like "K7QM-29XD".
  code: string;
  name: string;
  email: string;
  // The ticket type's name.
  ticket: string;
  // A PNG data URL, holding the check-in link for the door.
  qrCode: string;
}
