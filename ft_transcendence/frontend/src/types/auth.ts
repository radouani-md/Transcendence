// Import the User type so we can reuse the existing user structure.
import type { User } from "./user";

// Describes the response returned by the backend after login or refresh.
export interface AuthResponse {
  message: string;
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: User;
}

// Describes the two possible outcomes of a login attempt.
export type LoginResult =
  | { requiresTwoFactor: true }
  | { requiresTwoFactor: false };

// Describes the authentication information and actions shared by AuthContext.
export interface AuthContextType {
  // Information about the currently authenticated user.
  user: User | null;

  // Access token kept in React memory.
  accessToken: string | null;

  // Indicates whether a user is currently authenticated.
  isAuthenticated: boolean;

  // Indicates whether the initial session check is running.
  isLoading: boolean;

  // Indicates whether a temporary 2FA login challenge is available.
  hasTwoFactorChallenge: boolean;

  // Log in using the user's email and password.
  // The result tells the Login page whether 2FA verification is required.
  login: (email: string, password: string) => Promise<LoginResult>;

  // 2FA: Complete login by verifying the code sent by email.
  // Complete login by verifying the authenticator code.
  verifyTwoFactor: (code: string) => Promise<void>;

  // Replace the access token after a password change.
  updateAccessToken: (accessToken: string) => void;

  // Log out and clear the current authentication state.
  logout: () => Promise<void>;
}