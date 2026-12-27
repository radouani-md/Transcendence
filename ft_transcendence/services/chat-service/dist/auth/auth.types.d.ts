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
export declare const UUID_REGEX: RegExp;
export declare function isValidUuid(value: unknown): value is string;
export declare function isValidUserRole(value: unknown): value is UserRole;
