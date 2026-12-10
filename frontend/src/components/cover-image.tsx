import Image from "next/image";

// Fills its parent, which must be `relative`, and crops to fit.
export function CoverImage({ src }: { src: string }) {
  return <Image src={src} alt="" fill unoptimized className="object-cover" />;
}
