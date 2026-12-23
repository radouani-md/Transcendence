"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

// Import the shared authentication context.
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const t = useTranslations("auth");
  const language = useLocale();
  const router = useRouter();

  // Get the login function from AuthContext.
  const { login } = useAuth();

  // Arabic requires right-to-left layout.
  const isArabic = language === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [showPassword, setShowPassword] = useState(false);

  // Prevent multiple login submissions.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Allow the user to choose EN, FR, or AR.
  function changeLanguage(newLanguage: string) {
    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  // Authenticate using the real backend through AuthContext.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    // Clear any previous message.
    setMessage("");
    setIsSubmitting(true);

    try {
      // Send the email and password to the backend.
      await login(email, password);

      // Display the translated success message.
      setMessageType("success");
      setMessage(t("loginSuccessMessage"));

      // Redirect the authenticated user to the home page.
      router.replace("/home");
    } catch (error) {
      // Display the error returned by the backend.
      setMessageType("error");

      if (error instanceof Error) {
        // Backend-specific errors will be translated later.
        setMessage(error.message);
      } else {
        setMessage(t("loginFailed"));
      }
    } finally {
      // Re-enable the login button.
      setIsSubmitting(false);
    }
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat p-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.45)), url('/images/background-stadium.png')",
      }}
    >
      {/* Language Selector */}
      <div
        className={`absolute top-6 ${
          isArabic ? "right-6" : "left-6"
        } flex h-10 items-center gap-2 rounded-lg bg-white px-3 shadow-md transition hover:bg-gray-100`}
      >
        <Languages className="h-4 w-4 text-gray-800" />

        <select
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          aria-label={t("changeLanguage")}
          className="cursor-pointer bg-transparent text-sm font-semibold text-gray-800 outline-none"
        >
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">AR</option>
        </select>
      </div>

      {/* Login Card */}
      <div
        className="w-full max-w-md rounded-2xl border border-gray-100 bg-white px-8 py-10 shadow-2xl"
        dir={isArabic ? "rtl" : "ltr"}
      >
        <div className="mb-6 flex justify-center">
          <Image
            src="/images/Logo.png"
            alt="FanZone Logo"
            width={150}
            height={50}
            className="object-contain"
          />
        </div>

        <p className="mt-4 mb-8 text-center text-sm text-gray-500">
          {t("loginSubtitle")}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("emailAddress")}
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("enterEmail")}
              autoComplete="email"
              required
              maxLength={20}
              className="auth-input"
            />
          </div>

          {/* Password */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-gray-700"
              >
                {t("password")}
              </label>
              
              {/* FEAT-01: link to the forgot password page */}
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                {t("forgotPassword")}
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t("enterPassword")}
                autoComplete="current-password"
                required
                maxLength={15}
                className={`auth-input ${isArabic ? "pl-12" : "pr-12"}`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? t("hidePassword") : t("showPassword")
                }
                aria-pressed={showPassword}
                className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 ${
                  isArabic ? "left-4" : "right-4"
                }`}
              >
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 4 10 7-0.4 1.1-1.2 2.2-2.3 3.2" />
                    <path d="M6.2 6.2C4 7.5 2.5 9.5 2 12c1 3 5 7 10 7 1.1 0 2.2-.2 3.2-.6" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? t("signingIn") : t("loginButton")}
          </button>
        </form>

        {/* Success / Error Message */}
        {message && (
          <p
            role="status"
            aria-live="polite"
            className={`mt-4 text-center text-sm ${
              messageType === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        {/* Social Login */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />

          <span className="text-xs font-medium text-gray-400">
            {t("orContinueWith")}
          </span>

          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <div className="grid grid-cols-2 gap-3"></div>

        {/* Signup Link */}
        <p className="mt-7 text-center text-sm text-gray-500">
          {t("newToFanZone")}{" "}
          <Link
            href="/signup"
            className="font-bold text-orange-500 hover:text-blue-600"
          >
            {t("createAccount")}
          </Link>
        </p>
      </div>
    </main>
  );
}
