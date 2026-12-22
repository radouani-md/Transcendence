import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState, useEffect } from "react";

type ImageAvatarProps = {
  avatarUrl: string | null;
};

export default function ImageAvatar({ avatarUrl }: ImageAvatarProps) {
  const [hasError, setHasError] = useState(false);
  const IMAGE_BASE_URL = "http://localhost:3003/images/users";
  
  useEffect(() => {
    setHasError(false);
  }, [avatarUrl]);

  const t = useTranslations("Profile");
  const imageUrl = !hasError ? `${IMAGE_BASE_URL}/${avatarUrl}` : `${IMAGE_BASE_URL}/default-avatar.jpeg`;

  return (
    <div className="absolute start-6 top-[172px] w-24 h-24">
      <Image
        src = {imageUrl}
        alt = {t("profileAvatar")}
        fill
        unoptimized
        onError={() => setHasError(true)}
        className = "rounded-full object-cover border-2 border-white cursor-pointer"
      />
    </div>
  );
}