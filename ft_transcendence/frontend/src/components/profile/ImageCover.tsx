import Image from "next/image";
import {useState} from "react";
import { useTranslations } from "use-intl";
import { ImageCoverProps } from "@/types/profile";


export default function ImageCover({ coverUrl }: ImageCoverProps) {
  const [isFaildUploadCover, setIsFaildUploadCover] = useState(false);
  const IMAGE_BASE_URL = "/images/cover";

  const t = useTranslations("Profile");
  const imageUrl = !isFaildUploadCover ? `${IMAGE_BASE_URL}/${coverUrl}` : `${IMAGE_BASE_URL}/default-cover.jpeg` ;

  return (
    <div className="relative h-[220px] w-full">
      <Image
        src = {imageUrl}
        alt = {t("profileCover")}
        fill
        unoptimized
        onError = {() => setIsFaildUploadCover(true)}
        className="rounded-t-2xl object-cover  transition-opacity cursor-pointer"
      />
    </div>
  );
}