import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { ApiError } from "@/lib/api";

export function showServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: Error,
) {
  if (error instanceof ApiError && error.errors.length > 0) {
    for (const issue of error.errors) {
      form.setError(issue.path as Path<T>, { message: issue.message });
    }
    return;
  }
  form.setError("root", { message: error.message });
}
