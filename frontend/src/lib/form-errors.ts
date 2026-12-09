import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { ApiError } from "@/lib/api";

export function showServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: Error,
  fieldFor: Record<string, Path<T>> = {},
) {
  if (error instanceof ApiError && error.errors.length > 0) {
    for (const issue of error.errors) {
      const field = fieldFor[issue.path] ?? (issue.path as Path<T>);
      form.setError(field, { message: issue.message });
    }
    return;
  }
  form.setError("root", { message: error.message });
}
