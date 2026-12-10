import { z } from 'zod';

// An ISO date-time with a time zone offset, turned into a Date.
export const dateTime = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));
