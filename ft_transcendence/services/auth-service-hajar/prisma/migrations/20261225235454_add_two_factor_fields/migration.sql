CREATE TYPE "TwoFactorPurpose" AS ENUM ('ENABLE', 'LOGIN');

-- Remove old TOTP columns only if they exist.
ALTER TABLE "User"
DROP COLUMN IF EXISTS "pendingTwoFactorSecret",
DROP COLUMN IF EXISTS "pendingTwoFactorSecretExpiresAt",
DROP COLUMN IF EXISTS "twoFactorLastUsedStep",
DROP COLUMN IF EXISTS "twoFactorSecret";

-- Create the new table for email verification codes.
CREATE TABLE "TwoFactorCode" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "purpose" "TwoFactorPurpose" NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TwoFactorCode_pkey" PRIMARY KEY ("id")
);

-- One code per user and purpose.
CREATE UNIQUE INDEX "TwoFactorCode_userId_purpose_key"
ON "TwoFactorCode"("userId", "purpose");

-- Delete a user's codes automatically when their account is deleted.
ALTER TABLE "TwoFactorCode"
ADD CONSTRAINT "TwoFactorCode_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
