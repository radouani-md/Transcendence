
"use client";

import { useState, type SubmitEvent } from "react";
import { useTranslations } from "next-intl";
import { requestPasswordReset } from "@/lib/api/passwordReset";
import AuthCard from "./AuthCard";

export default function ForgotPassword() {
  const t = useTranslations("auth");

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const status = await requestPasswordReset(email);

      if (status === 200) {
        setIsSent(true);
      } else {
        setError(
          t(status === 429 ? "tooManyAttempts" : "requestFailed")
        );
      }
    } catch {
      setError(t("requestFailed"));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      title={t("forgotPasswordTitle")}
      subtitle={t("forgotPasswordSubtitle")}
    >
      {isSent ? (
        <p role="status" className="text-center text-sm text-green-600">
          {t("resetLinkSent")}
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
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
              onChange={(event) =>
                setEmail(event.target.value.slice(0, 100))
              }
              maxLength={100}
              placeholder={t("enterEmail")}
              autoComplete="email"
              required
              className="auth-input"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {t(isSubmitting ? "sending" : "sendResetLink")}
          </button>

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
