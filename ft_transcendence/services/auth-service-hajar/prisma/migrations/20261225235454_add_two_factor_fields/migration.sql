-- AlterTable
ALTER TABLE "User" ADD COLUMN     "pendingTwoFactorSecret" TEXT,
ADD COLUMN     "pendingTwoFactorSecretExpiresAt" TIMESTAMP(3),
ADD COLUMN     "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "twoFactorEnabledAt" TIMESTAMP(3),
ADD COLUMN     "twoFactorLastUsedStep" INTEGER,
ADD COLUMN     "twoFactorSecret" TEXT;
