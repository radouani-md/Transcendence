// Describes the roles available in FanZone.
export type UserRole = "FAN" | "CLUB" | "ADMIN";

// Describes the information returned by the backend for a user.
export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: UserRole;
  createdAt: string;
}
