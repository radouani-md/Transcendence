"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "../../../public/images/Logo.png";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <nav className="absolute left-0 top-0 z-20 w-full">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        {/* FanZone Logo */}
        <Image
          src={Logo}
          alt="FanZone Logo"
          width={250}
          height={50}
          className="object-contain"
        />

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            Home
          </Link>

          <Link
            href="#featured-matches"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            Matches
          </Link>

          <Link
            href="#standings"
            className="font-semibold text-white transition hover:text-orange-400"
          >
            Standings
          </Link>
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="rounded-lg bg-white px-5 py-2.5 font-semibold text-gray-900 transition hover:bg-gray-200"
          >
            Log In
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-[#155DFB] px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          className="text-3xl font-bold text-white md:hidden"
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Dark Overlay */}
      {isMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMenu}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* Left Side Drawer */}
      <div
        className={`fixed left-0 top-0 z-40 flex h-screen w-72 max-w-[85vw] flex-col bg-gray-900 p-6 shadow-2xl transition-transform duration-300 md:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <span className="text-xl font-bold text-white">Menu</span>

          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close menu"
            className="text-2xl text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-7">
          <Link
            href="/"
            onClick={closeMenu}
            className="text-lg font-semibold text-white hover:text-orange-400"
          >
            Home
          </Link>

          <Link
            href="#featured-matches"
            onClick={closeMenu}
            className="text-lg font-semibold text-white hover:text-orange-400"
          >
            Matches
          </Link>

          <Link
            href="#standings"
            onClick={closeMenu}
            className="text-lg font-semibold text-white hover:text-orange-400"
          >
            Standings
          </Link>
        </div>

        <div className="mt-auto flex flex-col gap-3">
          <Link
            href="/login"
            onClick={closeMenu}
            className="rounded-lg bg-white px-5 py-3 text-center font-semibold text-gray-900"
          >
            Log In
          </Link>

          <Link
            href="/signup"
            onClick={closeMenu}
            className="rounded-lg bg-[#155DFB] px-5 py-3 text-center font-semibold text-white"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}