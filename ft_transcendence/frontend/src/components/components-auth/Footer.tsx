
"use client";

import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";

export default function Footer() {
  const t = useTranslations("footer");
  const language = useLocale();
  const isArabic = language === "ar";

  return (
    <footer
      dir={isArabic ? "rtl" : "ltr"}
      className="bg-[#111827] px-6 py-12 text-white"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-gray-700 pb-10 md:grid-cols-3">

          {/* Description */}
          <p className="mt-4 max-w-xs text-sm leading-6 text-gray-400">
            {t("description")}
          </p>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 font-bold">{t("explore")}</h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/" className="transition hover:text-white">
                  {t("home")}
                </Link>
              </li>

              <li>
                <Link
                  href="/#featured-matches"
                  className="transition hover:text-white"
                >
                  {t("matches")}
                </Link>
              </li>

              <li>
                <Link
                  href="/#standings"
                  className="transition hover:text-white"
                >
                  {t("standings")}
                </Link>
              </li>

              <li>
                <Link href="/login" className="transition hover:text-white">
                  {t("login")}
                </Link>
              </li>

              <li>
                <Link href="/signup" className="transition hover:text-white">
                  {t("signup")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-4 font-bold">{t("legal")}</h3>

            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <Link href="/terms" className="transition hover:text-white">
                  {t("terms")}
                </Link>
              </li>

              <li>
                <Link href="/privacy" className="transition hover:text-white">
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 text-center text-sm text-gray-400">
          © 2027 FanZone. {t("copyright")}
        </div>
      </div>
    </footer>
  );
}
