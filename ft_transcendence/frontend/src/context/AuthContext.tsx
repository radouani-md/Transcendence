
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { AuthResponse, AuthContextType } from "@/types/auth";
import type { User } from "@/types/user";

// Backend URL for our authentication service.
// const AUTH_API_URL = "http://localhost:3009/auth";
const AUTH_API_URL = "/auth";


// Create the shared authentication context.
const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Store the currently authenticated user.
  const [user, setUser] = useState<User | null>(null);

  // Store the access token in React memory.
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // Track whether the initial session check is running.
  const [isLoading, setIsLoading] = useState(true);

  // Prevent duplicate session restoration requests.
  const refreshRequest = useRef<Promise<void> | null>(null);

  // Check whether a user is authenticated.
  const isAuthenticated = user !== null && accessToken !== null;

  // Restore the session when the application first loads.
  useEffect(() => {
    if (refreshRequest.current) {
      return;
    }

    refreshRequest.current = (async () => {
      try {
        // Ask the backend for a new access token using the HttpOnly cookie.
        const response = await fetch(`${AUTH_API_URL}/refresh`, {
          method: "POST",
          credentials: "include",
        });

        // No valid session exists.
        if (!response.ok) {
          setUser(null);
          setAccessToken(null);
          return;
        }

        // Read the restored user and access token.
        const data: AuthResponse = await response.json();

        setUser(data.user);
        setAccessToken(data.accessToken);
      } catch (error) {
        console.error("Session restoration failed:", error);
        setUser(null);
        setAccessToken(null);
      } finally {
        // The initial authentication check is finished.
        setIsLoading(false);
      }
    })();
  }, []);

  // Authenticate the user using their email and password.
  async function login(email: string, password: string): Promise<void> {
    const response = await fetch(`${AUTH_API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    // Read the backend response.
    const data = await response.json();

    // Display the backend error if login fails.
    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    // Save the authenticated user and access token.
    setUser(data.user);
    setAccessToken(data.accessToken);
  }

  // Log out the user and invalidate their refresh token.
  async function logout(): Promise<void> {
    try {
      const response = await fetch(`${AUTH_API_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout request failed");
      }
    } finally {
      // Clear local authentication state.
      setUser(null);
      setAccessToken(null);
    }
  }

  // Share authentication information and functions with the application.
  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for accessing authentication information.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
