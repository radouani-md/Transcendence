
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";

// Access the temporary challenge and verification function.
import { useAuth } from "@/context/AuthContext";

export default function TwoFactor() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  // Prevent multiple verification requests.
  const [isSubmitting, setIsSubmitting] = useState(false);

  const language = useLocale();
  const t = useTranslations("auth");
  const router = useRouter();

  // Read the 2FA state and verification function from AuthContext.
  const {
    verifyTwoFactor,
    hasTwoFactorChallenge,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const isArabic = language === "ar";

  // A visitor cannot use this page without a valid login challenge.
  useEffect(() => {
    if (!isLoading && !hasTwoFactorChallenge && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isLoading, hasTwoFactorChallenge, isAuthenticated, router]);

  // Change the language and refresh the page using the selected locale.
  function changeLanguage(newLanguage: string) {
    document.cookie = `language=${newLanguage}; Path=/; Max-Age=31536000; SameSite=Lax`;
    router.refresh();
  }

  // Verify the authenticator code with the backend.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // The authenticator code must contain exactly six digits.
    if (!/^\d{6}$/.test(code)) {
      setMessageType("error");
      setMessage(t("invalidVerificationCode"));
      return;
    }

    // Clear the previous message and start verification.
    setMessage("");
    setIsSubmitting(true);

    try {
      // Send the code and temporary challenge token to the backend.
      await verifyTwoFactor(code);

      // The user is now fully authenticated.
      setMessageType("success");
      setMessage(t("verificationSuccess"));

      // Redirect to the application.
      router.replace("/home");
    } catch (error) {
      // Display the backend error, for example an invalid or expired code.
      setMessageType("error");

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage(t("invalidVerificationCode"));
      }
    } finally {
      // Re-enable the button.
      setIsSubmitting(false);
    }
  }

  // Do not display the verification form without a challenge.
  // The effect above will redirect the visitor to login.
  if (!hasTwoFactorChallenge && !isAuthenticated) {
    return null;
  }

  return (
    <main
      className="fixed inset-0 z-0 flex min-h-screen w-full items-center justify-center overflow-y-auto bg-cover bg-center bg-no-repeat p-6"
      style={{
        backgroundImage:
          "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.45)), url('/images/background-stadium.png')",
      }}
    >
      {/* Language selector: EN / FR / AR */}
      <div
        className={`fixed top-6 z-20 ${
          isArabic ? "right-6" : "left-6"
        } flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-gray-700 shadow-sm`}
      >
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

      {/* Authentication card */}
      <div
        dir={isArabic ? "rtl" : "ltr"}
        className="relative z-10 my-auto w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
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

        <h1 className="text-center text-2xl font-bold text-gray-900">
          {t("twoFactorTitle")}
        </h1>

        <p className="mt-3 text-center text-sm text-gray-700">
          {t("twoFactorSubtitle")}
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <label
            htmlFor="code"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t("verificationCode")}
          </label>

          <input
            id="code"
            type="text"
            inputMode="numeric"
            value={code}
            onChange={(event) =>
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
            }
            placeholder={t("enterVerificationCode")}
            maxLength={6}
            required
            autoComplete="one-time-code"
            disabled={isSubmitting}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? t("verifying") : t("verifyButton")}
          </button>
        </form>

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

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            {t("backToLogin")}
          </Link>
        </div>
      </div>
    </main>
  );
}
