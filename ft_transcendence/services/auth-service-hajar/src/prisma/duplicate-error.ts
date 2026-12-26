// Error 409.
import { ConflictException } from '@nestjs/common';

// ACC-05: turn a duplicate value error of the database into a clear 409.
export function rethrowDuplicate(error: unknown, message: string): never {
  // P2002 is the Prisma code for a unique value that already exists.
  if ((error as { code?: string } | null)?.code === 'P2002') {
    // Answer 409 with a readable message.
    throw new ConflictException(message);
  }

  // Any other error stays unchanged.
  throw error;
}
