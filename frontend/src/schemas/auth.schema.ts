import { z } from "zod";

export const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_LOGO_SIZE = 2 * 1024 * 1024;

const email = z.email("Enter a valid email address").trim().toLowerCase();

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Enter your organization's name").max(100),
  email,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 -]{7,20}$/, "Enter a valid phone number"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use at most 128 characters"),
  description: z.string().trim().max(1000).optional(),
  logo: z
    .instanceof(File)
    .refine((file) => LOGO_TYPES.includes(file.type), "Use a PNG, JPG or WebP image")
    .refine((file) => file.size <= MAX_LOGO_SIZE, "Use an image up to 2 MB")
    .optional(),
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128, "Use at most 128 characters"),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
