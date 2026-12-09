import axios from "axios";
import type { ApiErrorBody, ValidationIssue } from "@/types/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly errors: ValidationIssue[] = [],
  ) {
    super(message);
  }
}

export const api = axios.create({ baseURL: "/api" });

api.interceptors.response.use(undefined, (error) => {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    throw error;
  }
  const body = error.response?.data;
  throw new ApiError(
    error.response?.status ?? 0,
    body?.message ?? "Something went wrong. Try again.",
    body?.errors,
  );
});
