"use client";

// React hooks and the type of the submit event.
import { useEffect, useRef, useState, type SubmitEvent } from "react";
// Client side navigation link.
import Link from "next/link";
// Translated texts.
import { useTranslations } from "next-intl";
// API call that saves the new password.
import { resetPassword } from "@/lib/api/passwordReset";
// Shared card layout.
import AuthCard from "./AuthCard";

// The four things this page can display.
type View = "checking" | "form" | "invalid" | "done";

// FEAT-01: page opened from the link in the email.
export default function ResetPassword() {
  // Texts of the auth section.
  const t = useTranslations("auth");
  // Secret token of the link, kept only in memory.
  const token = useRef("");
  // What is displayed now.
  const [view, setView] = useState<View>("checking");
  // New password typed by the user.
  const [newPassword, setNewPassword] = useState("");
  // Second typing of the new password.
  const [confirmPassword, setConfirmPassword] = useState("");
  // Error message, empty when there is none.
  const [error, setError] = useState("");
  // True while we wait for the server.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs once when the page opens.
  useEffect(() => {
    // Token already read, nothing to do.
    if (token.current) return;

    // Read the token after the # (this part is never sent to the server, so it is not in the logs).
    const value = new URLSearchParams(window.location.hash.slice(1)).get("token");
    // The page was opened without a link.
    if (!value) {
      setView("invalid");
      return;
    }

    // Remember the token for the submit.
    token.current = value;
    // Remove the token from the address bar and the history.
    window.history.replaceState(null, "", window.location.pathname);
    // The link has a token, display the form.
    setView("form");
  }, []);

  // Called when the form is submitted.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Stop the browser from reloading the page.
    event.preventDefault();
    // Clear the previous error.
    setError("");

    // Check the two passwords before calling the server.
    if (newPassword !== confirmPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

    // Disable the button to avoid a double submit.
    setIsSubmitting(true);

    try {
      // Send the token and the new password.
      const status = await resetPassword(
        token.current,
        newPassword,
        confirmPassword,
      );
      // The password was changed.
      if (status === 200) setView("done");
      // The link is wrong, expired or already used.
      else if (status === 400) setView("invalid");
      // Show a special message when there were too many attempts.
      else setError(t(status === 429 ? "tooManyAttempts" : "requestFailed"));
    // The server could not be reached.
    } catch {
      setError(t("requestFailed"));
    // Always enable the button again.
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    // Shared card with the texts of this page.
    <AuthCard title={t("resetPasswordTitle")} subtitle={t("resetPasswordSubtitle")}>
      {/* Success message */}
      {view === "done" && (
        <p role="status" className="text-center text-sm text-green-600">
          {t("passwordResetSuccess")}
        </p>
      )}

      {/* Bad link: offer to ask for a new one */}
      {view === "invalid" && (
        <div role="alert" className="text-center text-sm text-red-600">
          <p>{t("invalidResetLink")}</p>
          <Link
            href="/forgot-password"
            className="mt-3 inline-block font-semibold text-blue-600 hover:text-blue-700"
          >
            {t("requestNewLink")}
          </Link>
        </div>
      )}

      {/* New password form */}
      {view === "form" && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            {/* Label linked to the field below */}
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("newPassword")}
            </label>
            {/* Controlled field: its value lives in the React state */}
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              // Helps the browser and password managers.
              autoComplete="new-password"
              // Same limits as the backend.
              minLength={8}
              maxLength={72}
              required
              className="auth-input"
            />
          </div>

          <div>
            {/* Label linked to the field below */}
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("confirmPassword")}
            </label>
            {/* Controlled field: its value lives in the React state */}
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              // Helps the browser and password managers.
              autoComplete="new-password"
              // Same limits as the backend.
              minLength={8}
              maxLength={72}
              required
              className="auth-input"
            />
          </div>

          {/* Submit button, disabled while waiting */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {t(isSubmitting ? "saving" : "resetPasswordButton")}
          </button>

          {/* Error message, read aloud by screen readers */}
          {error && (
            <p role="alert" className="text-center text-sm text-red-600">
              {error}
            </p>
          )}
        </form>
      )}
    </AuthCard>
  );
}
