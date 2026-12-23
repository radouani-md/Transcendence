export type UserRole = 'FAN' | 'CLUB' | 'ADMIN';

export interface JwtPayload {
  sub: string;
  email?: string;
  role: UserRole;
  fullName?: string;
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export interface AuthRequest {
  headers: {
    authorization?: string;
  };
  user?: AuthenticatedUser;
}

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const VALID_ROLES = new Set<string>(['FAN', 'CLUB', 'ADMIN']);

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

export function isValidUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && VALID_ROLES.has(value);
}
