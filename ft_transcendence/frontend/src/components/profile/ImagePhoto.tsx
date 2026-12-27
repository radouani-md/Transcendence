"use client";

import Image from "next/image";
import {Ellipsis, Trash2} from "lucide-react";
import { useState } from "react"
import { useTranslations } from "next-intl";

type ImagePhotoProps = {
  src: string;
  alt: string;
  setSelectedPhoto: (src: string) => void;
  onDelete?: () => void;
};

export default function ImagePhoto({
    src,
    alt,
    setSelectedPhoto,
    onDelete,
  }: ImagePhotoProps) {

  const [isopen, setOpen] = useState(false);
  const t = useTranslations("Profile")

  return (
    <div className="relative aspect-square">
      <div
        className="relative w-full h-full cursor-pointer overflow-hidden"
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

      { onDelete  && (

        <div className="absolute right-3 top-3 z-20">

          <button
            type="button"
            aria-label={t("photoOptions")}
            aria-expanded={isopen}
            onClick={(event) => {
              event.stopPropagation();
              setOpen(!isopen);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:text-[#92b6e1] transition "
          >
            <Ellipsis className="w-6 h-6" strokeWidth={3}/>
          </button>

          {isopen && (
            <div className="absolute right-0 top-11 z-30 min-w-40 rounded-xl border border-gray-200 bg-[#F3F5F9] p-1 shadow-xl">

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setOpen(false);
                  onDelete();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                {t("deletePhoto")}
              </button>

            </div>
          )}

        </div>

        
      )}  


          
    </div>
  );
}
