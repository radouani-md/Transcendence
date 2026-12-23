"use client";

// React hooks.
import { useEffect, useRef, type ReactNode } from "react";
// Current address and navigation.
import { usePathname, useRouter } from "next/navigation";
// Current user.
import { useAuth } from "@/context/AuthContext";
// Shared loader.
import SessionLoader from "./SessionLoader";

// FE-01: hides private pages from visitors. The data itself is protected by the backend.
export default function RequireAuth({ children }: { children: ReactNode }) {
  // Current page.
  const pathname = usePathname();
  // Used for the redirect.
  const router = useRouter();
  // Login state.
  const { user, isAuthenticated, isLoading } = useAuth();

  // Is this an admin page?
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");

  // Remembers if the user was logged in on this page.
  const wasAuthenticated = useRef(false);

  // Where to send the user, null means stay here.
  let redirectTo: string | null = null;
  // Wait for the session check before deciding.
  if (!isLoading) {
    // Visitor: go to the login page.
    if (!isAuthenticated) redirectTo = "/login";
    // Logged in but not admin: go to the home page.
    else if (isAdminPage && user?.role !== "ADMIN") redirectTo = "/home";
  }

  // Redirect after the render, never during it.
  useEffect(() => {
    // Remember it for the logout.
    if (isAuthenticated) wasAuthenticated.current = true;
    // Allowed here, nothing to do.
    if (!redirectTo) return;

    // The user has just clicked on logout.
    const hasLoggedOut = !isAuthenticated && wasAuthenticated.current;
    // After a logout go to the landing page, otherwise to the chosen page.
    router.replace(hasLoggedOut ? "/" : redirectTo);
  }, [isAuthenticated, redirectTo, router]);

  // Never display the private page while checking or redirecting.
  if (isLoading || redirectTo) return <SessionLoader />;

  // Allowed: display the page.
  return children;
}
