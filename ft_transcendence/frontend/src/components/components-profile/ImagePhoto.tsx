"use client";

import Image from "next/image";

type ImagePhotoProps = {
  src: string;
  alt: string;
  setSelectedPhoto: (src: string) => void;
};

export default function ImagePhoto({
  src,
  alt,
  setSelectedPhoto,
}: ImagePhotoProps) {
  return (
    <div
      className="relative aspect-square cursor-pointer overflow-hidden"
      onClick={() => setSelectedPhoto(src)}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        className="object-cover"
      />
    </div>
  );
}