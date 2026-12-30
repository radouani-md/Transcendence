import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { ImageAvatarProps } from "@/types/profile";


export default function ImageAvatar({ avatarUrl }: ImageAvatarProps) {
  const [isFaildUploadCover, setIsFaildUploadCover] = useState(false);
  const IMAGE_BASE_URL = "/images/users";
  
  const t = useTranslations("Profile");
  const imageUrl = !isFaildUploadCover ? `${IMAGE_BASE_URL}/${avatarUrl}` : `${IMAGE_BASE_URL}/default-avatar.jpeg`;

  return (
    <div className="absolute start-6 top-[172px] w-24 h-24">
      <Image
        src = {imageUrl}
        alt = {t("profileAvatar")}
        fill
        unoptimized
        onError={() => setIsFaildUploadCover(true)}
        className = "rounded-full object-cover border-2 border-white cursor-pointer"
      />
    </div>
  );
}