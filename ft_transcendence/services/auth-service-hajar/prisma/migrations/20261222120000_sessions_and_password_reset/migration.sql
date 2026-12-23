-- SEC-07: version of the sessions, existing users start at 0.
ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- ACC-06: date when a refresh token was replaced.
ALTER TABLE "RefreshToken" ADD COLUMN "rotatedAt" TIMESTAMP(3);

-- FEAT-01: table of the password reset links.
CREATE TABLE "PasswordResetToken" (
    -- Unique id.
    "id" UUID NOT NULL,
    -- Hash of the token, never the token itself.
    "tokenHash" TEXT NOT NULL,
    -- Owner of the link.
    "userId" UUID NOT NULL,
    -- End of validity.
    "expiresAt" TIMESTAMP(3) NOT NULL,
    -- Creation date.
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Primary key.
    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- Two links can never have the same hash.
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- Faster search by user.
CREATE INDEX "PasswordResetToken_userId_idx" ON "PasswordResetToken"("userId");

-- Deleting a user also deletes the links.
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
