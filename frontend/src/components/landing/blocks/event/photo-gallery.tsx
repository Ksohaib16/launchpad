import type { ComponentConfig } from "@puckeditor/core";
import Image from "next/image";
import { eventOf } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";
import type { LandingBlocks } from "@/types/landing";

type GalleryProps = LandingBlocks["PhotoGallery"];

function Photos({ event, columns }: GalleryProps & { event: OrgEvent }) {
  if (event.gallery.length === 0) {
    return (
      <p className="text-sm opacity-70">
        Add photos in the event details to show them here.
      </p>
    );
  }
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3",
        columns === "3" && "@md:grid-cols-3",
      )}
    >
      {event.gallery.map((photo) => (
        <div
          key={photo.key}
          className="relative aspect-square overflow-hidden rounded-xl"
        >
          <Image
            src={photo.url}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ))}
    </div>
  );
}

export const PhotoGallery: ComponentConfig<GalleryProps> = {
  label: "Photo gallery",
  fields: {
    columns: {
      type: "radio",
      label: "Columns",
      options: [
        { label: "2", value: "2" },
        { label: "3", value: "3" },
      ],
    },
  },
  defaultProps: { columns: "3" },
  render: ({ puck, columns }) => (
    <Photos event={eventOf(puck)} columns={columns} />
  ),
};
