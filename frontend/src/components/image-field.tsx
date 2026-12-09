"use client";

import { ImageIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useImageUrl } from "@/hooks/use-image-url";

export const IMAGE_HINT = "PNG, JPG or WebP, up to 2 MB.";

interface ImageFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
}

export function ImageField<T extends FieldValues>({
  control,
  name,
  label,
}: ImageFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <div className="flex items-center gap-4">
            <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-card text-muted-foreground shadow-xs">
              <ImagePreview file={field.value} />
            </div>
            <div className="flex flex-col gap-1">
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                nativeButton={false}
                render={<label htmlFor={name} />}
              >
                {field.value ? "Change" : "Upload"} {label.toLowerCase()}
              </Button>
              <FieldDescription className="text-[10px]">
                {IMAGE_HINT}
              </FieldDescription>
            </div>
            {field.value && (
              <Button
                variant="destructive"
                size="icon-sm"
                className="ml-auto"
                aria-label={`Remove ${label.toLowerCase()}`}
                onClick={() => field.onChange(undefined)}
              >
                <Trash2Icon />
              </Button>
            )}
          </div>
          <ImageFileInput
            id={name}
            invalid={fieldState.invalid}
            onChange={field.onChange}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

function ImagePreview({ file }: { file?: File }) {
  const url = useImageUrl(file);
  if (!url) {
    return <ImageIcon className="size-5" />;
  }
  return <Image src={url} alt="" fill unoptimized className="object-cover" />;
}

export function ImageFileInput({
  id,
  invalid,
  onChange,
}: {
  id: string;
  invalid?: boolean;
  onChange: (file?: File) => void;
}) {
  return (
    <input
      id={id}
      type="file"
      accept="image/png,image/jpeg,image/webp"
      className="sr-only"
      aria-invalid={invalid}
      onChange={(event) => {
        onChange(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );
}
