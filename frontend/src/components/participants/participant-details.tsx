"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatCheckIn, formatDateTime } from "@/lib/dates";
import type { Participant } from "@/types/participant";

function answerText(answer: string | string[] | undefined) {
  const text = Array.isArray(answer) ? answer.join(", ") : answer;
  return text || "No answer";
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium wrap-break-word whitespace-pre-wrap">
        {value}
      </dd>
    </div>
  );
}

// Uses the questions as they were when they registered.
export function ParticipantDetails({
  participant,
  onClose,
}: {
  participant: Participant | null;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={participant !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent>
        {participant && (
          <>
            <SheetHeader>
              <SheetTitle>{participant.name}</SheetTitle>
              <SheetDescription>
                Registered {formatDateTime(participant.createdAt)}
              </SheetDescription>
            </SheetHeader>
            <dl className="flex flex-col gap-4 overflow-y-auto px-4 pb-6">
              <Detail label="Registration ID" value={participant.code} />
              <Detail label="Ticket" value={participant.ticket.name} />
              <Detail
                label="Checked in"
                value={formatCheckIn(participant.checkedInAt)}
              />
              <Detail label="Email" value={participant.email} />
              <Detail label="Phone" value={participant.phone} />
              {participant.questions.map((question) => (
                <Detail
                  key={question.id}
                  label={question.label}
                  value={answerText(participant.answers[question.id])}
                />
              ))}
            </dl>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
