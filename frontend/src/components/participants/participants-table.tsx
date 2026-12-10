import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCheckIn, formatDateTime } from "@/lib/dates";
import type { Participant } from "@/types/participant";

// Hidden on phones; the details panel shows them.
const desktopOnly = "max-sm:hidden";

export function ParticipantsTable({
  participants,
  onOpen,
}: {
  participants: Participant[];
  onOpen: (participant: Participant) => void;
}) {
  return (
    <div className="rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Name</TableHead>
            <TableHead className={desktopOnly}>Phone</TableHead>
            <TableHead className={desktopOnly}>Ticket</TableHead>
            <TableHead className={desktopOnly}>Registered</TableHead>
            <TableHead>Checked in</TableHead>
            <TableHead className={`pr-4 ${desktopOnly}`}>ID</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {participants.map((participant) => (
            <TableRow key={participant.id}>
              {/* max-w-0 + w-full: the name column gets the space left over,
                  so long emails end with "…" instead of pushing columns out. */}
              <TableCell className="w-full max-w-0 pl-4">
                {/* A button, so keyboards can open it. */}
                <button
                  type="button"
                  className="flex w-full flex-col text-left after:absolute after:inset-0"
                  onClick={() => onOpen(participant)}
                >
                  <span className="truncate font-medium">
                    {participant.name}
                  </span>
                  <span className="truncate text-muted-foreground">
                    {participant.email}
                  </span>
                </button>
              </TableCell>
              <TableCell className={desktopOnly}>{participant.phone}</TableCell>
              <TableCell className={desktopOnly}>
                {participant.ticket.name}
              </TableCell>
              <TableCell className={desktopOnly}>
                {formatDateTime(participant.createdAt)}
              </TableCell>
              <TableCell>{formatCheckIn(participant.checkedInAt)}</TableCell>
              <TableCell className={`pr-4 font-mono ${desktopOnly}`}>
                {participant.code}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
