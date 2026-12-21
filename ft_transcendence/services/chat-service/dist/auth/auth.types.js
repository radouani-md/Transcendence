export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_ROLES = new Set(['FAN', 'CLUB', 'ADMIN']);
export function isValidUuid(value) {
    return typeof value === 'string' && UUID_REGEX.test(value);
}
export function isValidUserRole(value) {
    return typeof value === 'string' && VALID_ROLES.has(value);
}
//# sourceMappingURL=auth.types.js.map