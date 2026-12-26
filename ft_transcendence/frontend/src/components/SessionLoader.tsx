"use client";

// Translated texts.
import { useTranslations } from "next-intl";
// Loading icon.
import { LoaderCircle } from "lucide-react";

// FE-01: full page loader shown while the session is checked or during a redirect.
export default function SessionLoader() {
  // Texts of the auth section.
  const t = useTranslations("auth");

  return (
    <div
      role="status"
      className="flex min-h-screen items-center justify-center"
    >
      {/* Loading animation */}
      <LoaderCircle
        className="h-10 w-10 animate-spin text-[#0055FF]"
        aria-hidden="true"
      />
      {/* Text for screen readers */}
      <span className="sr-only">{t("checkingSession")}</span>
    </div>
  );
}
