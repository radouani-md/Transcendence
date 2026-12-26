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

  // Log in using the user's email and password.
  login: (email: string, password: string) => Promise<void>;

  // Replace the access token after a password change.
  updateAccessToken: (accessToken: string) => void;

  // Log out and clear the current authentication state.
  logout: () => Promise<void>;
}
