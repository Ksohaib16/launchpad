import { z } from 'zod';

const email = z.email().trim().toLowerCase();

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 -]{7,20}$/, 'Invalid phone number'),
  password: z.string().min(8).max(128),
  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((value) => value || undefined),
});
export type SignUpDto = z.infer<typeof signUpSchema>;

export const loginSchema = z.object({
  email,
  password: z.string(),
});
export type LoginDto = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
