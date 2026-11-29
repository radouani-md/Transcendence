-- CreateTable
CREATE TABLE "ProductBuyer" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "buyerId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductBuyer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProductBuyer_productId_buyerId_key" ON "ProductBuyer"("productId", "buyerId");

-- AddForeignKey
ALTER TABLE "ProductBuyer" ADD CONSTRAINT "ProductBuyer_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
