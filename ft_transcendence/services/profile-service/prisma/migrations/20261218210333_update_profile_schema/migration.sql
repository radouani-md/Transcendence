/*
  Warnings:

  - You are about to drop the `SavedPost` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SavedPost" DROP CONSTRAINT "SavedPost_profileId_fkey";

-- DropTable
DROP TABLE "SavedPost";
