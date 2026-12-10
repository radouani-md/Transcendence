"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "../../../public/images/Logo.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessageType("success");
    setMessage("Password reset is not connected yet.");
  }

  return (
    <main className="auth-background flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white px-8 py-10 shadow-2xl">
        <div className="mb-6 flex justify-center">
                  <Image
                    src="/images/Logo.png"
                    alt="FanZone Logo"
                    width={150}
                    height={50}
                    className="object-contain"
                  />
                </div>

        <h1 className="mt-8 text-center text-2xl font-bold text-gray-900">
          Forgot Your Password?
        </h1>

        <p className="mt-3 mb-8 text-center text-sm leading-6 text-gray-500">
          Enter the email address associated with your account and we'll help
          you reset your password.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              className="auth-input"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
          >
            Send Reset Link
          </button>
        </form>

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

        <p className="mt-7 text-center text-sm text-gray-500">
          Remember your password?{" "}
          <Link
            href="/login"
            className="font-bold text-orange-500 hover:text-blue-600"
          >
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}