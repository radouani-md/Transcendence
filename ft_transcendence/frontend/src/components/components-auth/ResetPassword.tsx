
"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { resetPassword } from "@/lib/api/passwordReset";
import AuthCard from "./AuthCard";

type View = "checking" | "form" | "invalid" | "done";

export default function ResetPassword() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const isRTL = locale === "ar";

  const token = useRef("");
  const [view, setView] = useState<View>("checking");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Separate visibility state for each password field.
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (token.current) return;

    const value = new URLSearchParams(window.location.hash.slice(1)).get("token");

    if (!value) {
      setView("invalid");
      return;
    }

    token.current = value;
    window.history.replaceState(null, "", window.location.pathname);
    setView("form");
  }, []);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

    setIsSubmitting(true);

    try {
      const status = await resetPassword(
        token.current,
        newPassword,
        confirmPassword,
      );

      if (status === 200) setView("done");
      else if (status === 400) setView("invalid");
      else setError(t(status === 429 ? "tooManyAttempts" : "requestFailed"));
    } catch {
      setError(t("requestFailed"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div dir={isRTL ? "rtl" : "ltr"}>
      <AuthCard
        title={t("resetPasswordTitle")}
        subtitle={t("resetPasswordSubtitle")}
      >
        {view === "done" && (
          <p role="status" className="text-center text-sm text-green-600">
            {t("passwordResetSuccess")}
          </p>
        )}

        {view === "invalid" && (
          <div role="alert" className="text-center text-sm text-red-600">
            <p>{t("invalidResetToken")}</p>
            <Link
              href="/forgot-password"
              className="mt-3 inline-block font-semibold text-blue-600 hover:text-blue-700"
            >
              {t("requestNewLink")}
            </Link>
          </div>
        )}

        {view === "form" && (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("newPassword")}
              </label>

              {/* Password field with show/hide button. */}
              <div className="relative">
                <input
                  id="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value.slice(0, 40))
                  }
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={40}
                  required
                  className={`auth-input ${isRTL ? "pl-12" : "pr-12"}`}
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword((previous) => !previous)}
                  aria-label={t(showNewPassword ? "hidePassword" : "showPassword")}
                  aria-pressed={showNewPassword}
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 ${
                    isRTL ? "left-3" : "right-3"
                  }`}
                >
                  {showNewPassword ? (
                    // Eye with a slash: password is visible.
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                    >
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.3-1.4 2.7-2.8 3.8" />
                      <path d="M6.2 6.2C4.1 7.4 2.5 9.3 2 12c1 3 5 7 10 7 1.5 0 2.8-.3 4-.9" />
                    </svg>
                  ) : (
                    // Normal eye: password is hidden.
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("confirmPassword")}
              </label>

              {/* Confirmation field with its own show/hide button. */}
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value.slice(0, 40))
                  }
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={40}
                  required
                  className={`auth-input ${isRTL ? "pl-12" : "pr-12"}`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={t(
                    showConfirmPassword ? "hidePassword" : "showPassword",
                  )}
                  aria-pressed={showConfirmPassword}
                  className={`absolute top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 ${
                    isRTL ? "left-3" : "right-3"
                  }`}
                >
                  {showConfirmPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                    >
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.3-1.4 2.7-2.8 3.8" />
                      <path d="M6.2 6.2C4.1 7.4 2.5 9.3 2 12c1 3 5 7 10 7 1.5 0 2.8-.3 4-.9" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5"
                    >
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {t(isSubmitting ? "saving" : "resetPasswordButton")}
            </button>

            {error && (
              <p role="alert" className="text-center text-sm text-red-600">
                {error}
              </p>
            )}
          </form>
        )}
      </AuthCard>
    </div>
  );
}
