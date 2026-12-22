import Image from "next/image";
import {useState, useEffect} from "react";
import { useTranslations } from "use-intl";

type ImageCoverProps = {
  coverUrl: string | null;
};

export default function ImageCover({ coverUrl }: ImageCoverProps) {
  const [hasError, setHasError] = useState(false);
  const IMAGE_BASE_URL = "http://localhost:3003/images/cover";

  useEffect(() => {
    setHasError(false);
  }, [coverUrl]);

  const t = useTranslations("Profile");
  const imageUrl = !hasError ? `${IMAGE_BASE_URL}/${coverUrl}` : `${IMAGE_BASE_URL}/default-cover.jpeg` ;

  return (
    <div className="relative h-[220px] w-full">
      <Image
        src = {imageUrl}
        alt = {t("profileCover")}
        fill
        unoptimized
        onError = {() => setHasError(true)}
        className="rounded-t-2xl object-cover hover:opacity-80 transition-opacity cursor-pointer"
      />
    </div>
  );
}