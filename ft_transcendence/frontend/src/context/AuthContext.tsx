
"use client";

import { useChatConnection } from "@/lib/api/chat-ws";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthResponse,
  AuthContextType,
  LoginResult,
} from "@/types/auth";
import type { User } from "@/types/user";

const AUTH_API_URL = "/auth";

// Create the shared authentication context.
const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

// Shape returned by the backend when login requires 2FA.
interface TwoFactorChallengeResponse {
  requiresTwoFactor: true;
  challengeToken: string;
  message: string;
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Store the currently authenticated user.
  const [user, setUser] = useState<User | null>(null);

  // Store the normal access token in React memory.
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // Store the temporary token used only for the 2FA login step.
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  // Track whether the initial session check is running.
  const [isLoading, setIsLoading] = useState(true);

  // Prevent duplicate session restoration requests.
  const refreshRequest = useRef<Promise<void> | null>(null);

  // Check whether a user is fully authenticated.
  const isAuthenticated = user !== null && accessToken !== null;

  // Check whether a temporary 2FA challenge is available.
  const hasTwoFactorChallenge = challengeToken !== null;

  // Open the chat socket as soon as the user is logged in.
  useChatConnection(accessToken); 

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
  async function login(
    email: string,
    password: string,
  ): Promise<LoginResult> {
    const response = await fetch(`${AUTH_API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    // Read the backend response.
    const data:
      | AuthResponse
      | TwoFactorChallengeResponse
      | { message?: string } = await response.json();

    // Display the backend error if login fails.
    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    // The password was correct, but the user must complete 2FA.
    if ("requiresTwoFactor" in data && data.requiresTwoFactor) {
      if (!data.challengeToken) {
        throw new Error("The backend did not return a 2FA challenge token");
      }

      // Store only the temporary challenge.
      setChallengeToken(data.challengeToken);

      // Do not mark the user as authenticated yet.
      setUser(null);
      setAccessToken(null);

      return { requiresTwoFactor: true };
    }

    // Normal login: the backend returned a real access token and user.
    if (!("accessToken" in data) || !("user" in data)) {
      throw new Error("Invalid login response from the server");
    }

    // Clear any previous 2FA challenge.
    setChallengeToken(null);

    // Save the authenticated user and access token.
    setUser(data.user);
    setAccessToken(data.accessToken);

    return { requiresTwoFactor: false };
  }

  // 2FA: Complete login after the user enters the code sent by email.
  // 2FA: Complete login after the user enters the code sent by email.
  // Complete login after the user enters their authenticator code.
  async function verifyTwoFactor(code: string): Promise<void> {
    // A challenge token must exist before verification.
    if (!challengeToken) {
      throw new Error("Your 2FA login session has expired. Please log in again.");
    }

    const response = await fetch(`${AUTH_API_URL}/2fa/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        challengeToken,
        code,
      }),
    });

    // Read the backend response.
    const data: AuthResponse | { message?: string } =
      await response.json();

    // The code may be incorrect or the challenge may have expired.
    if (!response.ok) {
      throw new Error(data.message || "2FA verification failed");
    }

    // Make sure the backend returned a normal authenticated session.
    if (!("accessToken" in data) || !("user" in data)) {
      throw new Error("Invalid 2FA verification response from the server");
    }

    // Save the fully authenticated session.
    setUser(data.user);
    setAccessToken(data.accessToken);

    // The temporary challenge is no longer needed.
    setChallengeToken(null);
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
      // Clear all local authentication state.
      setUser(null);
      setAccessToken(null);
      setChallengeToken(null);
    }
  }

  // Share authentication information and functions with the application.
  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    hasTwoFactorChallenge,
    login,
    verifyTwoFactor,

    // SEC-07: lets the settings page save the new token.
    updateAccessToken: setAccessToken,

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
