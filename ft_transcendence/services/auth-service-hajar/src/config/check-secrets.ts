// Words that show a secret is a placeholder or easy to guess.
const WEAK_WORDS = /admin|password|secret|replace|change|example|test|1234/i;

// SEC-05: refuse a weak password for the first admin account.
export function assertStrongAdminPassword(password: string) {
  // Too short, or contains an easy word.
  if (password.length < 16 || WEAK_WORDS.test(password)) {
    // Stop here so the weak value can never be used.
    throw new Error(
      // Message shown in the logs to explain how to fix it.
      'ADMIN_PASSWORD is too weak. Use at least 16 random characters.',
    );
  }
}

// SEC-05: refuse to start with a weak key between services.
export function assertStrongInternalKey(key: string | undefined) {
  // Missing, too short, or contains an easy word.
  if (!key || key.length < 32 || WEAK_WORDS.test(key)) {
    // Stop here so the weak value can never be used.
    throw new Error(
      // Message shown in the logs to explain how to fix it.
      'INTERNAL_API_KEY is too weak. Generate one with: openssl rand -hex 32',
    );
  }
}
