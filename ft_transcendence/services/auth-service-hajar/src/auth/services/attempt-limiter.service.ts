// Nest tools to send a 429 error and to inject this service.
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

// Number of attempts and the time when the counter restarts.
type Attempts = { count: number; resetsAt: number };

// Limit of saved keys, so the memory cannot grow forever.
const MAX_TRACKED_KEYS = 10_000;

// Nest can give this service to other classes.
@Injectable()
// SEC-06: counts attempts in memory (login, password change, forgot password).
export class AttemptLimiterService {
  // One counter per key, for example login:ip:email.
  private readonly attempts = new Map<string, Attempts>();

  // Count one attempt and block when the limit is reached.
  hit(key: string, limit: number, windowMs: number) {
    // Current time in milliseconds.
    const now = Date.now();
    // Counter already saved for this key.
    const current = this.attempts.get(key);

    // First attempt, or the old window is finished.
    if (!current || current.resetsAt <= now) {
      // Free some memory before adding a key.
      this.makeRoom(now);
      // Start a new window with one attempt.
      this.attempts.set(key, { count: 1, resetsAt: now + windowMs });
      return;
    }

    // Limit reached: refuse the attempt.
    if (current.count >= limit) {
      // Answer 429.
      throw new HttpException(
        // Message for the client.
        'Too many attempts. Please try again later.',
        // HTTP code 429.
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // Still allowed: count this attempt.
    current.count += 1;
  }

  // Forget the attempts after a success.
  reset(key: string) {
    // Remove the counter.
    this.attempts.delete(key);
  }

  // Keep the map under its maximum size.
  private makeRoom(now: number) {
    // There is enough room, nothing to do.
    if (this.attempts.size < MAX_TRACKED_KEYS) return;

    // First remove the counters that are finished.
    for (const [key, value] of this.attempts) {
      // Remove the counter.
      if (value.resetsAt <= now) this.attempts.delete(key);
    }

    // Still full: remove the oldest ones.
    while (this.attempts.size >= MAX_TRACKED_KEYS) {
      // A Map keeps the insertion order, so the first key is the oldest.
      const oldest = this.attempts.keys().next().value;
      // The map is empty.
      if (oldest === undefined) return;
      // Remove the oldest counter.
      this.attempts.delete(oldest);
    }
  }
}
