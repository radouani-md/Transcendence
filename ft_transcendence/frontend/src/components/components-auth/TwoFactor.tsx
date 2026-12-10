"use client";

import { useState, type SubmitEvent } from "react";
import Link from "next/link";
import Image from "next/image";

export default function TwoFactor() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^\d{6}$/.test(code)) {
      setMessageType("error");
      setMessage("Please enter a valid 6-digit code.");
      return;
    }

    setMessageType("success");
    setMessage("Code submitted! Backend verification is not connected yet.");
  }

  return (
    <div>
      <div className="mt-7 w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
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
          Two-Factor Authentication
        </h1>

        <p className="mt-3 text-center text-sm text-gray-700">
          Enter the 6-digit verification code
        </p>

        <form onSubmit={handleSubmit} className="mt-8">
          <label
            htmlFor="code"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Verification Code
          </label>

          <input
            id="code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            placeholder="Enter your 6-digit code"
            maxLength={6}
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />

          <button
            type="submit"
            className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Verify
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

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
