"use client";

import { ImagePlusIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useController, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { useImageUrl } from "@/hooks/use-image-url";
import type { EventInput } from "@/schemas/event.schema";
import type { OrgEvent } from "@/types/event";

const MAX_PHOTOS = 5;

interface EventGalleryFieldProps {
  control: Control<EventInput>;
  saved: OrgEvent["gallery"];
}

export function EventGalleryField({ control, saved }: EventGalleryFieldProps) {
  const { field: gallery, fieldState } = useController({
    control,
    name: "media.gallery",
  });
  const { field: removed } = useController({
    control,
    name: "media.removedGalleryKeys",
  });

  const kept = saved.filter((photo) => !removed.value.includes(photo.key));
  const freeSlots = MAX_PHOTOS - kept.length - gallery.value.length;

  function addFiles(files: File[]) {
    gallery.onChange([...gallery.value, ...files.slice(0, freeSlots)]);
  }

  function removeFile(index: number) {
    gallery.onChange(gallery.value.filter((_, i) => i !== index));
  }

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="gallery">Photos</FieldLabel>
      <FieldDescription>
        Up to {MAX_PHOTOS} photos for the event page.
      </FieldDescription>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {kept.map((photo) => (
          <PhotoTile
            key={photo.key}
            url={photo.url}
            onRemove={() => removed.onChange([...removed.value, photo.key])}
          />
        ))}
        {gallery.value.map((file, index) => (
          <NewPhotoTile
            key={`${index}-${file.name}`}
            file={file}
            onRemove={() => removeFile(index)}
          />
        ))}
        {freeSlots > 0 && (
          <label
            htmlFor="gallery"
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed bg-muted/40 text-muted-foreground transition-colors hover:bg-muted"
          >
            <ImagePlusIcon className="size-5" />
            <span className="text-xs font-medium">Add</span>
          </label>
        )}
      </div>
      <input
        id="gallery"
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={(event) => {
          addFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      {/* An array field has one error per file, so flatten them into a list. */}
      <FieldError errors={[fieldState.error].flat()} />
    </Field>
  );
}

function NewPhotoTile({ file, onRemove }: { file: File; onRemove: () => void }) {
  const url = useImageUrl(file);
  return url ? <PhotoTile url={url} onRemove={onRemove} /> : null;
}

function PhotoTile({ url, onRemove }: { url: string; onRemove: () => void }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-lg border">
      <Image src={url} alt="" fill unoptimized className="object-cover" />
      <Button
        variant="secondary"
        size="icon-xs"
        className="absolute top-1.5 right-1.5"
        aria-label="Remove photo"
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </div>
  );
}
