/*
  Warnings:

  - You are about to drop the column `manufacturer` on the `Medicine` table. All the data in the column will be lost.
  - You are about to drop the column `doctorName` on the `Invoice` table. All the data in the column will be lost.
  - You are about to drop the column `batchNumber` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `expiryDate` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `medicineId` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `mrp` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `sellingPrice` on the `Batch` table. All the data in the column will be lost.
  - You are about to drop the column `batchId` on the `InvoiceItem` table. All the data in the column will be lost.
  - Added the required column `batchId` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batchNumber` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expiryDate` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `mrp` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `quantity` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `rack` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sellingPrice` to the `Medicine` table without a default value. This is not possible if the table is not empty.
  - Added the required column `medicineId` to the `InvoiceItem` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Medicine" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "expiryDate" DATETIME NOT NULL,
    "addedDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "quantity" INTEGER NOT NULL,
    "minStockAlert" INTEGER NOT NULL DEFAULT 10,
    "rack" TEXT NOT NULL,
    "mrp" REAL NOT NULL,
    "sellingPrice" REAL NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "batchId" INTEGER NOT NULL,
    CONSTRAINT "Medicine_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Medicine" ("addedDate", "id", "minStockAlert", "name") SELECT "addedDate", "id", "minStockAlert", "name" FROM "Medicine";
DROP TABLE "Medicine";
ALTER TABLE "new_Medicine" RENAME TO "Medicine";
CREATE TABLE "new_Invoice" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "customerName" TEXT,
    "customerPhone" TEXT,
    "totalAmount" REAL NOT NULL,
    "finalAmount" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Invoice" ("createdAt", "customerName", "customerPhone", "finalAmount", "id", "totalAmount") SELECT "createdAt", "customerName", "customerPhone", "finalAmount", "id", "totalAmount" FROM "Invoice";
DROP TABLE "Invoice";
ALTER TABLE "new_Invoice" RENAME TO "Invoice";
CREATE TABLE "new_Batch" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "groupNumber" TEXT,
    "addedDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Batch" ("addedDate", "id") SELECT "addedDate", "id" FROM "Batch";
DROP TABLE "Batch";
ALTER TABLE "new_Batch" RENAME TO "Batch";
CREATE TABLE "new_InvoiceItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "quantity" INTEGER NOT NULL,
    "price" REAL NOT NULL,
    "invoiceId" INTEGER NOT NULL,
    "medicineId" INTEGER NOT NULL,
    CONSTRAINT "InvoiceItem_invoiceId_fkey" FOREIGN KEY ("invoiceId") REFERENCES "Invoice" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "InvoiceItem_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "Medicine" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_InvoiceItem" ("id", "invoiceId", "price", "quantity") SELECT "id", "invoiceId", "price", "quantity" FROM "InvoiceItem";
DROP TABLE "InvoiceItem";
ALTER TABLE "new_InvoiceItem" RENAME TO "InvoiceItem";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
