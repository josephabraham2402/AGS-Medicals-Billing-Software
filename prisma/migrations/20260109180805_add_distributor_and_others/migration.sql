-- AlterTable
ALTER TABLE "Batch" ADD COLUMN "billAmount" REAL;
ALTER TABLE "Batch" ADD COLUMN "distributor" TEXT;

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
    "buyingRate" REAL NOT NULL DEFAULT 0,
    "sellingPrice" REAL NOT NULL,
    "batchNumber" TEXT NOT NULL,
    "batchId" INTEGER NOT NULL,
    CONSTRAINT "Medicine_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Medicine" ("addedDate", "batchId", "batchNumber", "expiryDate", "id", "minStockAlert", "mrp", "name", "quantity", "rack", "sellingPrice") SELECT "addedDate", "batchId", "batchNumber", "expiryDate", "id", "minStockAlert", "mrp", "name", "quantity", "rack", "sellingPrice" FROM "Medicine";
DROP TABLE "Medicine";
ALTER TABLE "new_Medicine" RENAME TO "Medicine";
CREATE UNIQUE INDEX "Medicine_name_batchNumber_key" ON "Medicine"("name", "batchNumber");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
