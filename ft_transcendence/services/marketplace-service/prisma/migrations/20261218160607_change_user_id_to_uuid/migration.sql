/*
  Warnings:

  - Changed the type of `sellerId` on the `Listing` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `buyerId` on the `ProductBuyer` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Listing" DROP COLUMN "sellerId",
ADD COLUMN     "sellerId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "ProductBuyer" DROP COLUMN "buyerId",
ADD COLUMN     "buyerId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ProductBuyer_productId_buyerId_key" ON "ProductBuyer"("productId", "buyerId");
