"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useForm, type DefaultValues } from "react-hook-form";
import { eventSteps } from "@/components/events/event-form-steps";
import { EventSteps } from "@/components/events/event-steps";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useSaveEvent } from "@/hooks/use-events";
import { showServerErrors } from "@/lib/form-errors";
import { eventSchema, type EventInput } from "@/schemas/event.schema";
import type { OrgEvent } from "@/types/event";

interface EventFormProps {
  defaultValues: DefaultValues<EventInput>;
  event?: OrgEvent;
}

export function EventForm({ defaultValues, event }: EventFormProps) {
  const form = useForm<EventInput>({
    resolver: zodResolver(eventSchema),
    defaultValues,
    mode: "onTouched",
  });
  const saveEvent = useSaveEvent(event?.id);
  const [step, setStep] = useState(0);
  const CurrentStep = eventSteps[step];
  const isLastStep = step === eventSteps.length - 1;
  const submitLabel = event ? "Save changes" : "Create event";

  async function goNext() {
    if (await form.trigger(CurrentStep.fields)) {
      setStep(step + 1);
    }
  }

  function onSubmit(values: EventInput) {
    saveEvent.mutate(values, {
      onError: (error) => {
        showServerErrors(form, error, { startsAt: "date", endsAt: "endTime" });
        goToFirstError();
      },
    });
  }

  function goToFirstError() {
    const fieldsWithErrors = Object.keys(form.formState.errors);
    const firstStepWithError = eventSteps.findIndex(({ fields }) =>
      fields.some((field) => fieldsWithErrors.includes(field)),
    );
    if (firstStepWithError >= 0) {
      setStep(firstStepWithError);
    }
  }

  function handleFormSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    if (isLastStep) {
      form.handleSubmit(onSubmit, goToFirstError)(submitEvent);
      return;
    }
    submitEvent.preventDefault();
    goNext();
  }

  return (
    <form noValidate onSubmit={handleFormSubmit}>
      <Card className="[--card-spacing:--spacing(6)]">
        <CardHeader className="border-b">
          <EventSteps
            steps={eventSteps.map(({ title }) => title)}
            current={step}
          />
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold">{CurrentStep.title}</h2>
            <p className="text-sm text-muted-foreground">
              {CurrentStep.description}
            </p>
          </div>
          <FieldGroup className="gap-4">
            <FormAlert message={form.formState.errors.root?.message} />
            <CurrentStep.Fields control={form.control} event={event} />
          </FieldGroup>
        </CardContent>
        <CardFooter className="gap-3">
          <span className="mr-auto text-sm text-muted-foreground">
            Step {step + 1} of {eventSteps.length}
          </span>
          {step === 0 ? (
            <Button
              variant="ghost"
              size="lg"
              nativeButton={false}
              render={<Link href={event ? `/events/${event.id}` : "/events"} />}
            >
              Cancel
            </Button>
          ) : (
            <Button
              variant="outline"
              size="lg"
              onClick={() => setStep(step - 1)}
            >
              Back
            </Button>
          )}
          <Button type="submit" size="lg" disabled={saveEvent.isPending}>
            {saveEvent.isPending && <Spinner data-icon="inline-start" />}
            {isLastStep ? submitLabel : "Next"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
