import { BadRequestException } from '@nestjs/common';

export interface ValidationIssue {
  path?: string;
  message: string;
}

// One shape for every validation error, so the frontend can show each
// message under its field.
export function validationError(errors: ValidationIssue[]) {
  return new BadRequestException({ message: 'Validation failed', errors });
}

type PathSegment = PropertyKey | { key: PropertyKey };

// The same error from schema issues. `prefix` puts the paths under a parent
// field, like "answers".
export function schemaIssuesError(
  issues: readonly { path?: readonly PathSegment[]; message: string }[],
  prefix: string[] = [],
) {
  return validationError(
    issues.map((issue) => {
      const segments = [...prefix, ...(issue.path ?? [])].map((segment) =>
        typeof segment === 'object' ? segment.key : segment,
      );
      return {
        path: segments.length > 0 ? segments.join('.') : undefined,
        message: issue.message,
      };
    }),
  );
}
