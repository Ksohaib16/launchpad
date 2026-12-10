import type { ComponentConfig } from "@puckeditor/core";
import { ImageIcon } from "lucide-react";
import NextImage from "next/image";
import { eventOf } from "@/components/landing/blocks/shared";
import { cn } from "@/lib/utils";
import type { OrgEvent } from "@/types/event";
import type { LandingBlocks } from "@/types/landing";

type ImageProps = LandingBlocks["Image"];

const SIZES: Record<ImageProps["size"], string> = {
  sm: "w-32",
  md: "w-72",
  full: "w-full",
};

const SHAPES: Record<ImageProps["shape"], string> = {
  rounded: "aspect-video rounded-2xl",
  square: "aspect-video",
  tile: "aspect-square rounded-3xl",
  circle: "aspect-square rounded-full",
};

// `source` is "banner", "logo" or "photo-<n>", one of the event's images.
function imageUrl(event: OrgEvent, source: string) {
  if (source === "banner") {
    return event.bannerUrl;
  }
  if (source === "logo") {
    return event.logoUrl;
  }
  return event.gallery[Number(source.replace("photo-", ""))]?.url ?? null;
}

export const Image: ComponentConfig<ImageProps> = {
  label: "Image",
  fields: {
    source: {
      type: "select",
      label: "Image",
      options: [
        { label: "Banner", value: "banner" },
        { label: "Logo", value: "logo" },
        ...[0, 1, 2, 3, 4].map((index) => ({
          label: `Photo ${index + 1}`,
          value: `photo-${index}`,
        })),
      ],
    },
    url: { type: "text", label: "Or an image link (https://…)" },
    shape: {
      type: "radio",
      label: "Shape",
      options: [
        { label: "Rounded", value: "rounded" },
        { label: "Square corners", value: "square" },
        { label: "Square photo", value: "tile" },
        { label: "Circle", value: "circle" },
      ],
    },
    size: {
      type: "radio",
      label: "Size",
      options: [
        { label: "S", value: "sm" },
        { label: "M", value: "md" },
        { label: "Full", value: "full" },
      ],
    },
  },
  defaultProps: { source: "banner", url: "", shape: "rounded", size: "full" },
  render: ({ puck, source, url, shape, size }) => {
    const src = url || imageUrl(eventOf(puck), source);

    return (
      <div
        className={cn(
          "relative mx-auto flex max-w-full items-center justify-center overflow-hidden bg-current/10",
          SIZES[size],
          SHAPES[shape],
        )}
      >
        {src ? (
          <NextImage
            src={src}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <ImageIcon className="size-6" />
        )}
      </div>
    );
  },
};
