import { z } from 'zod';
import { dateTime } from '../common/schemas.js';

// from/to come from the browser, so days follow its time zone.
export const participantsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  ticketId: z.uuid().optional(),
  from: dateTime.optional(),
  to: dateTime.optional(),
});
export type ParticipantsQuery = z.infer<typeof participantsQuerySchema>;
