"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import Logo from "../../../public/images/Logo.png";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const t = useTranslations("navbar");
  const language = useLocale();
  const router = useRouter();

  const isArabic = language === "ar";

  function closeMenu() {
    setIsMenuOpen(false);
  }

  // Change language and refresh the page.
  function changeLanguage(newLanguage: string) {
    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    closeMenu();
    router.refresh();
  }

  return (
    <nav
      dir={isArabic ? "rtl" : "ltr"}
      className="absolute left-0 top-0 z-20 w-full"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:gap-6 md:px-6">
        {/* Logo */}
        <Link href="/" onClick={closeMenu} className="shrink-0">
          <Image
            src={Logo}
            alt="FanZone Logo"
            width={250}
            height={50}
            className="h-auto w-36 object-contain sm:w-44 md:w-[250px]"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            {t("home")}
          </Link>

          <Link
            href="#featured-matches"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            {t("matches")}
          </Link>

          <Link
            href="#standings"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            {t("standings")}
          </Link>
        </div>

        {/* Desktop Authentication and Language */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Desktop Language Selector */}
          <div className="flex h-[42px] items-center justify-center gap-2 rounded-lg bg-white px-5 py-0 text-gray-900 shadow-md transition hover:bg-gray-200">
            <Languages className="h-4 w-4 shrink-0" />

            <select
              value={language}
              onChange={(event) => changeLanguage(event.target.value)}
              aria-label={t("changeLanguage")}
              className="h-full cursor-pointer bg-transparent text-sm font-semibold leading-none outline-none"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
          </div>

          <Link
            href="/login"
            className="flex h-[42px] items-center justify-center rounded-lg bg-white px-5 font-semibold text-gray-900 transition hover:bg-gray-200"
          >
            {t("login")}
          </Link>

          <Link
            href="/signup"
            className="flex h-[42px] items-center justify-center rounded-lg bg-[#155DFB] px-5 font-semibold text-white transition hover:bg-blue-700"
          >
            {t("signup")}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={isMenuOpen}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/30 text-3xl font-bold text-white transition hover:bg-white/10 md:hidden"
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMenuOpen && (
        <button
          type="button"
          aria-label={t("closeMenu")}
          onClick={closeMenu}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Mobile Drawer */}
      <div
        className={`fixed top-0 z-40 flex h-screen w-72 max-w-[85vw] flex-col bg-gray-900 p-6 shadow-2xl transition-transform duration-300 md:hidden ${
          isArabic ? "right-0" : "left-0"
        } ${
          isMenuOpen
            ? "translate-x-0"
            : isArabic
              ? "translate-x-full"
              : "-translate-x-full"
        }`}
      >
        {/* Drawer Header */}
        <div className="mb-10 flex items-center justify-between">
          <span className="text-xl font-bold text-white">{t("menu")}</span>

          <button
            type="button"
            onClick={closeMenu}
            aria-label={t("closeMenu")}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-2xl text-white transition hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex flex-col gap-7">
          <Link
            href="/"
            onClick={closeMenu}
            className="text-lg font-semibold text-white transition hover:text-orange-400"
          >
            {t("home")}
          </Link>

          <Link
            href="#featured-matches"
            onClick={closeMenu}
            className="text-lg font-semibold text-white transition hover:text-orange-400"
          >
            {t("matches")}
          </Link>

          <Link
            href="#standings"
            onClick={closeMenu}
            className="text-lg font-semibold text-white transition hover:text-orange-400"
          >
            {t("standings")}
          </Link>
        </div>

        {/* Bottom Actions */}
        <div className="mt-auto flex flex-col gap-3">
          {/* Mobile Language Selector */}
          <div className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-white px-5 text-gray-900 shadow-md">
            <Languages className="h-4 w-4 shrink-0" />

            <select
              value={language}
              onChange={(event) => changeLanguage(event.target.value)}
              aria-label={t("changeLanguage")}
              className="cursor-pointer bg-transparent text-sm font-semibold outline-none"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
          </div>

          {/* Login */}
          <Link
            href="/login"
            onClick={closeMenu}
            className="w-full rounded-lg bg-white px-5 py-3 text-center font-semibold text-gray-900 transition hover:bg-gray-200"
          >
            {t("login")}
          </Link>

          {/* Signup */}
          <Link
            href="/signup"
            onClick={closeMenu}
            className="w-full rounded-lg bg-[#155DFB] px-5 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
          >
            {t("signup")}
          </Link>
        </div>
      </div>
    </nav>
  );
}
