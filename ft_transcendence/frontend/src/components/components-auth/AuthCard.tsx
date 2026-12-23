"use client";

// Type for anything React can display.
import type { ReactNode } from "react";
// Next.js optimized image.
import Image from "next/image";
// Client side navigation link.
import Link from "next/link";
// Lets us refresh the page after a language change.
import { useRouter } from "next/navigation";
// Current language and translated texts.
import { useLocale, useTranslations } from "next-intl";
// Icon of the language selector.
import { Languages } from "lucide-react";

// Values that each page gives to this shared card.
interface AuthCardProps {
  // Big title of the card.
  title: string;
  // Small text under the title.
  subtitle: string;
  // The form or message displayed inside the card.
  children: ReactNode;
}

// FEAT-01: shared layout of the forgot and reset password pages.
export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  // Texts of the auth section.
  const t = useTranslations("auth");
  // Current language: en, fr or ar.
  const language = useLocale();
  // Next.js router.
  const router = useRouter();
  // Arabic is written from right to left.
  const isArabic = language === "ar";

  // Save the chosen language and reload the texts.
  function changeLanguage(newLanguage: string) {
    // Keep the language in a cookie for one year.
    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    // Ask the server to render the page in the new language.
    router.refresh();
  }

  return (
    // Full screen page with the stadium in the background.
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat p-6"
      style={{
        // Dark layer on top of the image so the card is easy to read.
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.45)), url('/images/background-stadium.png')",
      }}
    >
      <div
        // Language selector, on the right side in Arabic.
        className={`absolute top-6 ${
          isArabic ? "right-6" : "left-6"
        } flex h-10 items-center gap-2 rounded-lg bg-white px-3 shadow-md`}
      >
        {/* Icon, hidden from screen readers */}
        <Languages className="h-4 w-4 text-gray-800" aria-hidden="true" />

        {/* Changes the language when a new option is chosen */}
        <select
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          aria-label={t("changeLanguage")}
          className="cursor-pointer bg-transparent text-sm font-semibold text-gray-800 outline-none"
        >
          {/* English */}
          <option value="en">EN</option>
          {/* French */}
          <option value="fr">FR</option>
          {/* Arabic */}
          <option value="ar">AR</option>
        </select>
      </div>

      <div
        // White card.
        className="w-full max-w-md rounded-2xl border border-gray-100 bg-white px-8 py-10 shadow-2xl"
        // Text direction depends on the language.
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="mb-6 flex justify-center">
          {/* FanZone logo */}
          <Image
            src="/images/Logo.png"
            alt="FanZone Logo"
            width={150}
            height={50}
            className="object-contain"
          />
        </div>

        {/* Title received from the page */}
        <h1 className="text-center text-2xl font-bold text-gray-900">
          {title}
        </h1>
        {/* Subtitle received from the page */}
        <p className="mt-3 mb-8 text-center text-sm text-gray-500">
          {subtitle}
        </p>

        {/* Form or message received from the page */}
        {children}

        {/* Link back to the login page */}
        <p className="mt-7 text-center text-sm">
          <Link
            href="/login"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            {t("backToLogin")}
          </Link>
        </p>
      </div>
    </main>
  );
}
