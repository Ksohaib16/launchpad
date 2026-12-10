"use client";

import { ImageIcon, Trash2Icon, UploadIcon } from "lucide-react";
import { Controller, useFormState, type Control } from "react-hook-form";
import { CoverImage } from "@/components/cover-image";
import { IMAGE_HINT, ImageFileInput } from "@/components/image-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useImageUrl } from "@/hooks/use-image-url";
import type { EventInput } from "@/schemas/event.schema";

interface EventMediaFieldProps {
  control: Control<EventInput>;
  bannerUrl?: string | null;
  logoUrl?: string | null;
}

export function EventMediaField({
  control,
  bannerUrl,
  logoUrl,
}: EventMediaFieldProps) {
  const { errors } = useFormState({ control, name: "media" });
  const bannerError = errors.media?.banner;
  const logoError = errors.media?.logo;

  return (
    <Field data-invalid={Boolean(bannerError || logoError)}>
      <FieldLabel htmlFor="banner">Banner and logo</FieldLabel>
      <div className="relative pb-10">
        <Controller
          name="media.banner"
          control={control}
          render={({ field, fieldState }) => (
            <>
              <BannerPicker
                inputId="banner"
                label="banner"
                file={field.value}
                currentUrl={bannerUrl}
                onRemove={() => field.onChange(undefined)}
              />
              <ImageFileInput
                id="banner"
                invalid={fieldState.invalid}
                onChange={field.onChange}
              />
            </>
          )}
        />
        <Controller
          name="media.logo"
          control={control}
          render={({ field, fieldState }) => (
            <div className="absolute bottom-0 left-5 flex items-end gap-3">
              <LogoBadge file={field.value} currentUrl={logoUrl} />
              {field.value && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => field.onChange(undefined)}
                >
                  Remove logo
                </Button>
              )}
              <ImageFileInput
                id="logo"
                invalid={fieldState.invalid}
                onChange={field.onChange}
              />
            </div>
          )}
        />
      </div>
      <FieldError errors={[bannerError, logoError]} />
    </Field>
  );
}

function LogoBadge({
  file,
  currentUrl,
}: {
  file?: File;
  currentUrl?: string | null;
}) {
  const url = useImageUrl(file, currentUrl);

  return (
    <label
      htmlFor="logo"
      aria-label={url ? "Change logo" : "Upload logo"}
      className="group/logo relative flex size-20 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border-4 border-card bg-muted text-muted-foreground shadow-sm"
    >
      {url ? (
        <CoverImage src={url} />
      ) : (
        <>
          <ImageIcon className="size-5" />
          <span className="text-[11px] font-medium">Logo</span>
        </>
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition-opacity group-hover/logo:opacity-100">
        {url ? "Change" : "Upload"}
      </span>
    </label>
  );
}

interface BannerPickerProps {
  inputId: string;
  label: string;
  file?: File;
  currentUrl?: string | null;
  onRemove: () => void;
}

function BannerPicker({
  inputId,
  label,
  file,
  currentUrl,
  onRemove,
}: BannerPickerProps) {
  const url = useImageUrl(file, currentUrl);

  if (!url) {
    return (
      <label
        htmlFor={inputId}
        className="flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/40 px-4 pb-10 text-center transition-colors hover:bg-muted sm:aspect-3/1 sm:pb-0"
      >
        <span className="flex size-10 items-center justify-center rounded-full border bg-card text-muted-foreground shadow-xs">
          <UploadIcon className="size-4" />
        </span>
        <span className="text-sm font-medium">Upload a {label}</span>
        <span className="text-xs text-muted-foreground">
          {IMAGE_HINT} A wide image (3:1) looks best.
        </span>
      </label>
    );
  }

  return (
    <div className="relative aspect-3/1 w-full overflow-hidden rounded-xl border">
      <CoverImage src={url} />
      <div className="absolute right-3 bottom-3 flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          nativeButton={false}
          render={<label htmlFor={inputId} />}
        >
          Change
        </Button>
        {file && (
          <Button
            variant="secondary"
            size="icon-sm"
            className="text-destructive"
            aria-label={`Remove ${label}`}
            onClick={onRemove}
          >
            <Trash2Icon />
          </Button>
        )}
      </div>
    </div>
  );
}
