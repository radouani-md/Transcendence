import {
  // Used when the auth service does not answer (503).
  ServiceUnavailableException,
  // Used when the session is not valid any more (401).
  UnauthorizedException,
} from '@nestjs/common';

// SEC-08: ask the auth service if the user of this token still exists and is still logged in.
export async function requireActiveSession(token: string): Promise<void> {
  // Address of the auth service inside the Docker network.
  const authUrl =
    // Use the address from compose, or the default container name.
    process.env.AUTH_SERVICE_URL ?? 'http://auth-service-hajar:3000';

  // Declared here so it can be used after the try block.
  let response: Response;

  try {
    // Call the auth route that checks the token against the database.
    response = await fetch(`${authUrl}/auth/current-user`, {
      // Forward the same token that the user sent to us.
      headers: { Authorization: `Bearer ${token}` },
      // Give up after 3 seconds so the request never hangs.
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // The auth service is down, so we cannot trust the token: answer 503.
    throw new ServiceUnavailableException('Auth service is unavailable');
  }

  // Auth refused the token: user deleted or password changed.
  if (response.status === 401 || response.status === 403) {
    // Tell the client to log in again.
    throw new UnauthorizedException('Session is no longer valid');
  }

  // Any other error means that the check itself failed.
  if (!response.ok) {
    // Refuse the request instead of letting an unchecked user in.
    throw new ServiceUnavailableException('Auth verification failed');
  }
}
