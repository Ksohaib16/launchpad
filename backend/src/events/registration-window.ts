import type { ValidationIssue } from '../common/validation-error.js';
import { registrationClosesAt as closesAt } from './event-state.js';

interface EventTimes {
  startsAt: Date;
  endsAt: Date;
}

interface RegistrationDates {
  registrationOpensAt: Date | null;
  registrationClosesAt: Date | null;
}

// No closing time = closes when the event starts.
export function registrationWindowIssues(
  event: EventTimes,
  { registrationOpensAt: opens, registrationClosesAt }: RegistrationDates,
): ValidationIssue[] {
  const closes = closesAt({ registrationClosesAt, startsAt: event.startsAt });
  const issues: ValidationIssue[] = [];
  if (opens && opens >= event.startsAt) {
    issues.push({
      path: 'registrationOpensAt',
      message: 'Registration must open before the event starts',
    });
  } else if (opens && opens >= closes) {
    issues.push({
      path: 'registrationOpensAt',
      message: 'Registration must open before it closes',
    });
  }
  if (closes > event.endsAt) {
    issues.push({
      path: 'registrationClosesAt',
      message: 'Registration must close by the time the event ends',
    });
  }
  return issues;
}
