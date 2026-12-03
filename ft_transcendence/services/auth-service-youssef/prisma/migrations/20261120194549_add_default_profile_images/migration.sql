-- AlterTable
ALTER TABLE "User" ALTER COLUMN "avatarUrl" SET DEFAULT '/images/users/default-avatar.jpeg',
ALTER COLUMN "coverUrl" SET DEFAULT '/images/cover/default-cover.jpeg',
ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
