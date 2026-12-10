import { z } from "zod";

// The same phone rule as the server.
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 -]{7,20}$/, "Enter a valid phone number");
