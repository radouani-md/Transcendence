"use client";

// React hook and type.
import { useEffect, type ReactNode } from "react";
// Navigation.
import { useRouter } from "next/navigation";
// Current user.
import { useAuth } from "@/context/AuthContext";
// Shared loader.
import SessionLoader from "./SessionLoader";

// FE-01: opposite of RequireAuth, for pages that only make sense without an account (landing, login, signup).
export default function GuestOnly({ children }: { children: ReactNode }) {
  // Used for the redirect.
  const router = useRouter();
  // Login state.
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect after the render, never during it.
  // useEffect(() => {
  //   // replace() removes this page from the history, so the back arrow does not return to it.
  //   if (isAuthenticated) router.replace("/home");
  // }, [isAuthenticated, router]);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/home");
    }
  }, [isLoading, isAuthenticated, router]);

  // Never display the page while checking or redirecting.
  if (isLoading || isAuthenticated) return <SessionLoader />;

  // Visitor: display the page.
  return children;
}