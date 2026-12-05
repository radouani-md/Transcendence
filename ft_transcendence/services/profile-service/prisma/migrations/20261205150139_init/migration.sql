-- CreateEnum
CREATE TYPE "public"."UserType" AS ENUM ('USER', 'CLUB');

-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "userType" "public"."UserType" NOT NULL DEFAULT 'USER',
    "bio" TEXT,
    "avatarUrl" TEXT DEFAULT 'default-avatar.jpeg',
    "coverUrl" TEXT DEFAULT 'default-cover.jpeg',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");
