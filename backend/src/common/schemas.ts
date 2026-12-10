import { z } from 'zod';

// An ISO date-time with a time zone offset, turned into a Date.
export const dateTime = z.iso
  .datetime({ offset: true })
  .transform((value) => new Date(value));

export const PHONE = /^\+?[0-9 -]{7,20}$/;

// Stored lowercase, so the same address can't sign up or register twice.
export const email = z.email().trim().toLowerCase();

export const phone = z.string().trim().regex(PHONE, 'Invalid phone number');
