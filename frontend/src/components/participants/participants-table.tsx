import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Participant } from "@/types/participant";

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
            <TableHead>Phone</TableHead>
            <TableHead>Ticket</TableHead>
            <TableHead>Registered</TableHead>
            <TableHead className="pr-4">ID</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {participants.map((participant) => (
            <TableRow key={participant.id}>
              <TableCell className="pl-4">
                {/* A button, so keyboards can open it. */}
                <button
                  type="button"
                  className="flex flex-col text-left after:absolute after:inset-0"
                  onClick={() => onOpen(participant)}
                >
                  <span className="font-medium">{participant.name}</span>
                  <span className="text-muted-foreground">
                    {participant.email}
                  </span>
                </button>
              </TableCell>
              <TableCell>{participant.phone}</TableCell>
              <TableCell>{participant.ticket.name}</TableCell>
              <TableCell>
                {format(participant.createdAt, "d MMM, h:mm a")}
              </TableCell>
              <TableCell className="pr-4 font-mono">
                {participant.code}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
