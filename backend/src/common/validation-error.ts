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
