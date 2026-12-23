"use client";

// React state and the type of the submit event.
import { useState, type SubmitEvent } from "react";
// Translated texts.
import { useTranslations } from "next-intl";
// API call that asks for the reset email.
import { requestPasswordReset } from "@/lib/api/passwordReset";
// Shared card layout.
import AuthCard from "./AuthCard";

// FEAT-01: page where the user asks for a reset link.
export default function ForgotPassword() {
  // Texts of the auth section.
  const t = useTranslations("auth");
  // Email typed by the user.
  const [email, setEmail] = useState("");
  // Error message, empty when there is none.
  const [error, setError] = useState("");
  // True once the request was accepted.
  const [isSent, setIsSent] = useState(false);
  // True while we wait for the server.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Called when the form is submitted.
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Stop the browser from reloading the page.
    event.preventDefault();
    // Clear the previous error.
    setError("");
    // Disable the button to avoid a double submit.
    setIsSubmitting(true);

    try {
      // Ask the server to send the email.
      const status = await requestPasswordReset(email);
      // Accepted: display the confirmation.
      if (status === 200) setIsSent(true);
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
    <AuthCard title={t("forgotPasswordTitle")} subtitle={t("forgotPasswordSubtitle")}>
      {/* After the request: message. Before: form. The text never says if the email exists */}
      {isSent ? (
        <p role="status" className="text-center text-sm text-green-600">
          {t("resetLinkSent")}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            {/* Label linked to the field below */}
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              {t("emailAddress")}
            </label>
            {/* Controlled field: its value lives in the React state */}
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("enterEmail")}
              // Helps the browser and password managers.
              autoComplete="email"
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
            {t(isSubmitting ? "sending" : "sendResetLink")}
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
