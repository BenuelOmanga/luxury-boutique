import Image from "next/image";
import { publicImageUrl } from "@/lib/env";

/** A product photo, or an elegant placeholder when there is none yet. */
export function ProductImage({
  path,
  alt,
  sizes,
  priority = false,
}: {
  path?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  if (!path) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-sand">
        <span className="font-display text-lg italic text-stone">Photo coming soon</span>
      </div>
    );
  }
  return (
    <Image
      src={publicImageUrl(path)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
    />
  );
}
