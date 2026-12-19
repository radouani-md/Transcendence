"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

type UserRole = "FAN" | "CLUB";

export default function Signup() {
  const t = useTranslations("auth");
  const language = useLocale();
  const router = useRouter();
  const isArabic = language === "ar";

  const [fullName, setfullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("FAN");
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  // NEW: Tracks whether the registration request is being processed
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function changeLanguage() {
    const newLanguage = language === "en" ? "ar" : "en";

    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  // UPDATED: Register the user through the backend API
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Prevent the browser from refreshing the page when the form is submitted
    event.preventDefault();

    // Keep your existing terms validation
    if (!agreed) {
      setMessageType("error");
      setMessage(t("signupAgreeError"));
      return;
    }

    // Keep your existing password confirmation validation
    if (password !== confirmPassword) {
      setMessageType("error");
      setMessage(t("passwordsDoNotMatch"));
      return;
    }

    // NEW: Clear the previous message and indicate that registration is starting
    setMessage("");
    setIsSubmitting(true);

    try {
      // NEW: Send the user's information to the NestJS registration endpoint
      // const response = await fetch("http://localhost:3009/auth/register", {
      const response = await fetch("/auth/register", {

        method: "POST",

        // NEW: Allow the browser to receive the HttpOnly refresh-token cookie
        credentials: "include",

        // Tell the backend that we are sending JSON data
        headers: {
          "Content-Type": "application/json",
        },

        // Send only the fields expected by RegisterDto
        body: JSON.stringify({
          fullName,
          username,
          email,
          password,
          role,
        }),
      });

      // NEW: Read the backend's response
      const data = await response.json().catch(() => null);

      // NEW: Handle unsuccessful responses from the backend
      if (!response.ok) {
        const backendMessage = data?.message;

        const errorMessage = Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage;

        throw new Error(
          typeof errorMessage === "string"
            ? errorMessage
            : "Registration failed. Please try again.",
        );
      }

      // UPDATED: Registration succeeded — display a success message
setMessageType("success");
setMessage(
  role === "FAN" ? t("signupFanSuccess") : t("signupClubSuccess"),
);

// NEW: Redirect the user to Login after showing the success message
setTimeout(() => {
  router.push("/login");
}, 1500);
    } catch (error) {
      // NEW: Display errors returned by the backend or connection failures
      setMessageType("error");

      setMessage(
        error instanceof Error
          ? error.message
          : "Could not connect to the server. Please try again.",
      );
    } finally {
      // NEW: Stop the loading state whether registration succeeds or fails
      setIsSubmitting(false);
    }
  }

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat p-6 py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.45)), url('/background-stadium.png')",
      }}
    >
      {/* Language Switcher */}
      <button
        type="button"
        onClick={changeLanguage}
        className={`absolute top-6 ${
          language === "en" ? "left-6" : "right-6"
        } flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-md transition hover:bg-gray-100`}
      >
        <Languages className="h-4 w-4" />
        {language === "en" ? "EN" : "AR"}
      </button>

      {/* Signup Card */}
      <div
        dir={isArabic ? "rtl" : "ltr"}
        className="w-full max-w-md rounded-2xl border border-gray-100 bg-white px-8 py-9 shadow-2xl"
      >
        <h1 className="mt-7 text-center text-2xl font-bold text-gray-900">
          {t("signupTitle")}
        </h1>

        <p className="mt-2 mb-6 text-center text-sm text-gray-500">
          {t("signupSubtitle")}
        </p>

        {/* Avatar placeholder */}
        <div className="mb-6 flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-gray-300 bg-gray-50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="38"
              height="38"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-400"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </div>

          <p className="mt-2 text-xs text-gray-500">
            {t("profilePictureOptional")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("fullName")}
            </label>

            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(event) => setfullName(event.target.value)}
              placeholder={t("enterfullName")}
              autoComplete="name"
              required
              className="auth-input"
            />
          </div>

          {/* Username */}
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("username")}
            </label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder={t("enterUsername")}
              autoComplete="username"
              required
              className="auth-input"
            />
          </div>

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
              className="auth-input"
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("password")}
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t("enterPassword")}
                autoComplete="new-password"
                required
                minLength={8}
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

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("confirmPassword")}
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder={t("confirmYourPassword")}
                autoComplete="new-password"
                required
                minLength={8}
                className={`auth-input ${isArabic ? "pl-12" : "pr-12"}`}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword
                    ? t("hideConfirmPassword")
                    : t("showConfirmPassword")
                }
                aria-pressed={showConfirmPassword}
                className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-600 ${
                  isArabic ? "left-4" : "right-4"
                }`}
              >
                {showConfirmPassword ? (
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

          {/* Role Selection */}
          <fieldset className="pt-2">
            <legend className="mb-3 text-sm font-semibold text-gray-700">
              {t("chooseRole")}
            </legend>

            <div className="grid grid-cols-2 gap-3">
              {/* Fan */}
              <label
                className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-3 text-center transition ${
                  role === "FAN"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-600 hover:border-blue-300"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="FAN"
                  checked={role === "FAN"}
                  onChange={() => setRole("FAN")}
                  className="sr-only"
                />

                <span className="text-2xl" aria-hidden="true">
                  ⚽
                </span>

                <span className="mt-2 text-sm font-semibold">
                  {t("fanRole")}
                </span>
              </label>

              {/* Club */}
              <label
                className={`flex cursor-pointer flex-col items-center rounded-xl border-2 p-3 text-center transition ${
                  role === "CLUB"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-600 hover:border-blue-300"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="CLUB"
                  checked={role === "CLUB"}
                  onChange={() => setRole("CLUB")}
                  className="sr-only"
                />

                <span className="text-2xl" aria-hidden="true">
                  🏟️
                </span>

                <span className="mt-2 text-sm font-semibold">
                  {t("clubRole")}
                </span>
              </label>
            </div>
          </fieldset>

          {/* Terms and Privacy agreement */}
          <div className="flex items-start gap-2 pt-1">
            <input
              id="agreeToPolicies"
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              required
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#155DFB]"
            />

            <label
              htmlFor="agreeToPolicies"
              className="text-sm leading-6 text-gray-600"
            >
              {t("agreeTo")}{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-semibold text-blue-600 underline hover:text-orange-500"
              >
                {t("termsOfService")}
              </Link>{" "}
              {t("and")}{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="font-semibold text-blue-600 underline hover:text-orange-500"
              >
                {t("privacyPolicy")}
              </Link>
              .
            </label>
          </div>

          {/* Submit */}
          {/* UPDATED: Disable the button while the backend processes registration */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating account..." : t("createFanZoneAccount")}
          </button>
        </form>

        {/* Message */}
        {message && (
          <p
            role="status"
            className={`mt-4 text-center text-sm ${
              messageType === "success" ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-gray-500">
          {t("alreadyHaveProfile")}{" "}
          <Link
            href="/login"
            className="font-bold text-blue-600 hover:text-orange-500"
          >
            {t("logIn")}
          </Link>
        </p>
      </div>
    </main>
  );
}
