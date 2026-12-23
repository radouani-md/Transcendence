"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

type UserRole = "FAN" | "CLUB";
type SupportedLanguage = "en" | "fr" | "ar";

export default function Signup() {
  const t = useTranslations("auth");
  const language = useLocale() as SupportedLanguage;
  const router = useRouter();
  const isArabic = language === "ar";

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("FAN");
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Change the language using the same cookie system as the other pages.
  function changeLanguage(newLanguage: string) {
    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!agreed) {
      setMessageType("error");
      setMessage(t("signupAgreeError"));
      return;
    }

    if (password !== confirmPassword) {
      setMessageType("error");
      setMessage(t("passwordsDoNotMatch"));
      return;
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/auth/register", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          username,
          email,
          password,
          role,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const backendMessage = data?.message;

        const errorMessage = Array.isArray(backendMessage)
          ? backendMessage.join(", ")
          : backendMessage;

        throw new Error(
          typeof errorMessage === "string"
            ? errorMessage
            : t("registrationFailed"),
        );
      }

      setMessageType("success");
      setMessage(
        role === "FAN" ? t("signupFanSuccess") : t("signupClubSuccess"),
      );

      // Redirect to Login after displaying the success message.
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (error) {
      setMessageType("error");

      setMessage(
        error instanceof Error
          ? error.message
          : t("connectionError"),
      );
    } finally {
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
      {/* Language selector: EN / FR / AR */}
      <div
        className={`absolute top-6 ${
          isArabic ? "right-6" : "left-6"
        } flex h-10 items-center gap-2 rounded-lg bg-[#F3F4F6] px-3 py-1 transition hover:bg-[#E5E7EB]`}
      >
        <Languages className="h-4 w-4 text-gray-700" />

        <select
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          aria-label={t("changeLanguage")}
          className="cursor-pointer bg-transparent text-sm font-medium text-gray-800 outline-none"
        >
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">AR</option>
        </select>
      </div>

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
              onChange={(event) => setFullName(event.target.value)}
              placeholder={t("enterfullName")}
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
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
              minLength={3}
              maxLength={20}
              pattern="[a-zA-Z0-9_]+"
              title="Username must contain only letters, numbers, and underscores."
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
              maxLength={20}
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
                maxLength={15}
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
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? t("creatingAccount") : t("createFanZoneAccount")}
          </button>
        </form>

        {/* Success or error message */}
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