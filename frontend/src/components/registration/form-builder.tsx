"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { BackLink } from "@/components/back-link";
import { RegistrationForm } from "@/components/registration/registration-form";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { useCurrentEvent, useSaveEventForm } from "@/hooks/use-events";
import { EVENT_LOCKED } from "@/lib/events";
import {
  FIELD_TYPES,
  hasLimits,
  hasOptions,
  newField,
  withCleanOptions,
} from "@/lib/form";
import { showServerErrors } from "@/lib/form-errors";
import {
  formBuilderSchema,
  type FormBuilderInput,
} from "@/schemas/form.schema";
import type { OrgEvent } from "@/types/event";

export function FormBuilder() {
  const { data: event, isFetchedAfterMount } = useCurrentEvent();

  if (!event || !isFetchedAfterMount) {
    return <Skeleton className="h-96 rounded-xl" />;
  }
  if (event.status === "PUBLISHED") {
    throw new Error(EVENT_LOCKED);
  }
  return <FormEditor event={event} />;
}

function FormEditor({ event }: { event: OrgEvent }) {
  const form = useForm<FormBuilderInput>({
    resolver: zodResolver(formBuilderSchema),
    defaultValues: { fields: event.formFields },
  });
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "fields",
  });
  const questions = useWatch({ control: form.control, name: "fields" });
  const saveForm = useSaveEventForm(event.id);

  const save = form.handleSubmit(({ fields }) =>
    saveForm.mutate(fields.map(withCleanOptions), {
      onError: (error) => showServerErrors(form, error),
    }),
  );

  return (
    <div className="flex flex-col gap-6">
      <BackLink href={`/events/${event.id}`}>{event.name}</BackLink>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Registration form
          </h1>
          <p className="text-sm text-muted-foreground">
            Name, email and phone are always asked. Add your own questions.
          </p>
        </div>
        <Button disabled={saveForm.isPending} onClick={save}>
          {saveForm.isPending && <Spinner data-icon="inline-start" />}
          Save form
        </Button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          {fields.map((item, index) => (
            <QuestionEditor
              key={item.id}
              control={form.control}
              index={index}
              last={index === fields.length - 1}
              onMove={(to) => move(index, to)}
              onRemove={() => remove(index)}
            />
          ))}
          <Button variant="outline" onClick={() => append(newField())}>
            <PlusIcon data-icon="inline-start" />
            Add question
          </Button>
        </div>

        <Card className="lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>What people fill in to register.</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Remounts when a question changes, so it uses the new rules. */}
            <RegistrationForm
              key={JSON.stringify(questions)}
              fields={questions.map(withCleanOptions)}
              onSubmit={() =>
                toast.add({ type: "success", title: "Looks good" })
              }
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

interface QuestionEditorProps {
  control: Control<FormBuilderInput>;
  index: number;
  last: boolean;
  onMove: (to: number) => void;
  onRemove: () => void;
}

function QuestionEditor({
  control,
  index,
  last,
  onMove,
  onRemove,
}: QuestionEditorProps) {
  const type = useWatch({ control, name: `fields.${index}.type` });

  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-1">
          <p className="mr-auto text-sm font-medium">Question {index + 1}</p>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Move up"
            disabled={index === 0}
            onClick={() => onMove(index - 1)}
          >
            <ArrowUpIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Move down"
            disabled={last}
            onClick={() => onMove(index + 1)}
          >
            <ArrowDownIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Remove question"
            onClick={onRemove}
          >
            <Trash2Icon />
          </Button>
        </div>
        <TextField
          control={control}
          name={`fields.${index}.label`}
          label="Question"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            control={control}
            name={`fields.${index}.type`}
            label="Type"
            options={FIELD_TYPES}
          />
          <RequiredField control={control} index={index} />
        </div>
        {hasOptions(type) && <OptionsField control={control} index={index} />}
        {hasLimits(type) && (
          <div className="grid gap-4 sm:grid-cols-2">
            <LimitField control={control} index={index} limit="min" />
            <LimitField control={control} index={index} limit="max" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RequiredField({
  control,
  index,
}: {
  control: Control<FormBuilderInput>;
  index: number;
}) {
  return (
    <Controller
      control={control}
      name={`fields.${index}.required`}
      render={({ field }) => (
        <Field orientation="horizontal" className="self-end pb-2">
          <Checkbox
            id={field.name}
            checked={field.value}
            onCheckedChange={field.onChange}
          />
          <FieldLabel htmlFor={field.name}>Required</FieldLabel>
        </Field>
      )}
    />
  );
}

function OptionsField({
  control,
  index,
}: {
  control: Control<FormBuilderInput>;
  index: number;
}) {
  return (
    <Controller
      control={control}
      name={`fields.${index}.options`}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>Options, one per line</FieldLabel>
          <Textarea
            id={field.name}
            value={field.value.join("\n")}
            onChange={(event) => field.onChange(event.target.value.split("\n"))}
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

// min or max: a number's range, or a text answer's length. Empty means none.
function LimitField({
  control,
  index,
  limit,
}: {
  control: Control<FormBuilderInput>;
  index: number;
  limit: "min" | "max";
}) {
  return (
    <Controller
      control={control}
      name={`fields.${index}.${limit}`}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            {limit === "min" ? "Minimum" : "Maximum"}
            <span className="font-normal text-muted-foreground">Optional</span>
          </FieldLabel>
          <Input
            id={field.name}
            type="number"
            value={field.value ?? ""}
            onChange={(event) =>
              field.onChange(
                event.target.value === "" ? null : Number(event.target.value),
              )
            }
            aria-invalid={fieldState.invalid}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
