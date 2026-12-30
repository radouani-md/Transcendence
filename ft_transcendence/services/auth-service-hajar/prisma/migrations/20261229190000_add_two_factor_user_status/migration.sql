-- Add the email-based 2FA status to each user.
ALTER TABLE "User"
ADD COLUMN "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "twoFactorEnabledAt" TIMESTAMP(3);