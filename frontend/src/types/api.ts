export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ApiErrorBody {
  message: string;
  statusCode?: number;
  error?: string;
  errors?: ValidationIssue[];
}
