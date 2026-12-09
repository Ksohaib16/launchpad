"use client";

import { ImageIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo } from "react";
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

interface LogoFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
}

export function LogoField<T extends FieldValues>({
  control,
  name,
  label,
}: LogoFieldProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <div className="flex items-center gap-4">
            <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-card text-muted-foreground shadow-xs">
              <LogoPreview file={field.value} />
            </div>
            <div className="flex flex-col gap-1">
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                nativeButton={false}
                render={<label htmlFor={name} />}
              >
                {field.value ? "Change logo" : "Upload logo"}
              </Button>
              <FieldDescription className="text-[10px]">PNG, JPG or WebP, up to 2 MB.</FieldDescription>
            </div>
            {field.value && (
              <Button
                variant="destructive"
                size="icon-sm"
                className="ml-auto"
                aria-label="Remove logo"
                onClick={() => field.onChange(undefined)}
              >
                <Trash2Icon />
              </Button>
            )}
          </div>
          <input
            id={name}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            aria-invalid={fieldState.invalid}
            onChange={(event) => {
              field.onChange(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

function LogoPreview({ file }: { file?: File }) {
  const url = useMemo(
    () => (file ? URL.createObjectURL(file) : undefined),
    [file],
  );

  useEffect(() => {
    return () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [url]);

  if (!url) {
    return <ImageIcon className="size-5" />;
  }
  return <Image src={url} alt="" fill unoptimized className="object-cover" />;
}
