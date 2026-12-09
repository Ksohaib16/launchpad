import { z } from "zod";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export const imageFile = z
  .instanceof(File)
  .refine((file) => IMAGE_TYPES.includes(file.type), "Use a PNG, JPG or WebP image")
  .refine((file) => file.size <= MAX_IMAGE_SIZE, "Use an image up to 2 MB");
