"use client";

import { format } from "date-fns";
import { useWatch, type Control } from "react-hook-form";
import { EventGalleryField } from "@/components/events/event-gallery-field";
import { EventMediaField } from "@/components/events/event-media-field";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { FieldGroup } from "@/components/ui/field";
import { EVENT_CATEGORIES, EVENT_MODES } from "@/lib/events";
import type { EventInput } from "@/schemas/event.schema";
import type { OrgEvent } from "@/types/event";

interface StepProps {
  control: Control<EventInput>;
  event?: OrgEvent;
}

export const eventSteps = [
  {
    title: "Basics",
    description: "Name your event and tell people what it is about.",
    fields: ["name", "category", "description"],
    Fields: BasicsStep,
  },
  {
    title: "Date and place",
    description: "When the event happens and where people should go.",
    fields: ["date", "startTime", "endTime", "mode", "location"],
    Fields: ScheduleStep,
  },
  {
    title: "Organizer and media",
    description: "Who runs the event, how to reach them, and its images.",
    fields: ["organizerName", "contactEmail", "contactPhone", "media"],
    Fields: OrganizerStep,
  },
] satisfies {
  title: string;
  description: string;
  fields: (keyof EventInput)[];
  Fields: (props: StepProps) => React.ReactNode;
}[];

function BasicsStep({ control }: StepProps) {
  return (
    <>
      <TextField
        control={control}
        name="name"
        label="Event name"
        placeholder="DevSprint 2027"
      />
      <SelectField
        control={control}
        name="category"
        label="Category"
        options={EVENT_CATEGORIES}
        placeholder="Choose a category"
      />
      <TextField
        control={control}
        name="description"
        label="Description"
        placeholder="What is the event about, and who is it for?"
        multiline
      />
    </>
  );
}

function ScheduleStep({ control }: StepProps) {
  const online = useWatch({ control, name: "mode" }) === "ONLINE";

  return (
    <>
      <FieldGroup className="grid gap-4 sm:grid-cols-3">
        <TextField
          control={control}
          name="date"
          label="Date"
          type="date"
          min={format(new Date(), "yyyy-MM-dd")}
        />
        <TextField
          control={control}
          name="startTime"
          label="Start time"
          type="time"
        />
        <TextField control={control} name="endTime" label="End time" type="time" />
      </FieldGroup>
      <SelectField
        control={control}
        name="mode"
        label="Format"
        options={EVENT_MODES}
      />
      <TextField
        control={control}
        name="location"
        label={online ? "Meeting link" : "Venue"}
        placeholder={
          online
            ? "https://meet.google.com/..."
            : "Main Auditorium, Green Valley College"
        }
      />
    </>
  );
}

function OrganizerStep({ control, event }: StepProps) {
  return (
    <>
      <TextField control={control} name="organizerName" label="Organizer" />
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <TextField
          control={control}
          name="contactEmail"
          label="Contact email"
          type="email"
        />
        <TextField
          control={control}
          name="contactPhone"
          label="Contact phone"
          type="tel"
        />
      </FieldGroup>
      <EventMediaField
        control={control}
        bannerUrl={event?.bannerUrl}
        logoUrl={event?.logoUrl}
      />
      <EventGalleryField control={control} saved={event?.gallery ?? []} />
    </>
  );
}
