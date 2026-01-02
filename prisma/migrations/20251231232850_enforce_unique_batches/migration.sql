/*
  Warnings:

  - A unique constraint covering the columns `[name,batchNumber]` on the table `Medicine` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Medicine_name_batchNumber_key" ON "Medicine"("name", "batchNumber");
