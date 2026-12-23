import {
  // Lets Nest inject this service.
  Injectable,
  // Writes errors in the logs.
  Logger,
  // Error 503.
  ServiceUnavailableException,
} from '@nestjs/common';
// Access to the auth database.
import { PrismaService } from '../../prisma/prisma.service';

// Nest can give this service to other classes.
@Injectable()
// ACC-03: one place that creates the profile, used by the signup and by the admin.
export class ProfileClientService {
  // Logger with the name of this class.
  private readonly logger = new Logger(ProfileClientService.name);

  // Prisma is injected by Nest.
  constructor(private readonly prisma: PrismaService) {}

  // Create the profile, or undo the signup if it fails.
  async createProfileOrRemoveUser(userId: string) {
    try {
      // Address of the profile service.
      const baseUrl =
        // Use the address from compose, or the default container name.
        process.env.PROFILE_SERVICE_URL ?? 'http://profile-service:3000';

      // Ask the profile service to create the profile.
      const response = await fetch(`${baseUrl}/api/profile/me/internal`, {
        // Creation request.
        method: 'POST',
        headers: {
          // The body is JSON.
          'Content-Type': 'application/json',
          // Shared secret that proves the call comes from our own service.
          'x-internal-key': process.env.INTERNAL_API_KEY!,
        },
        // The profile only needs the user id.
        body: JSON.stringify({ userId }),
        // Give up after 5 seconds.
        signal: AbortSignal.timeout(5000),
      });

      // The profile service refused.
      if (!response.ok) {
        // Go to the catch block below.
        throw new Error(`Profile service answered ${response.status}`);
      }
    } catch (error) {
      // Keep the real reason in the logs.
      this.logger.error(`Profile creation failed for ${userId}`, error);
      // Delete the user, so nobody has a login without a profile.
      await this.prisma.user.deleteMany({ where: { id: userId } });

      // Answer 503 so the user can try again.
      throw new ServiceUnavailableException(
        // Message for the client.
        'Account could not be created. Please try again.',
      );
    }
  }
}
