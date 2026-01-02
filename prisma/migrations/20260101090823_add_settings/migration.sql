/*
  Warnings:

  - You are about to drop the column `companyName` on the `CompanySettings` table. All the data in the column will be lost.
  - You are about to drop the column `displayName` on the `CompanySettings` table. All the data in the column will be lost.
  - You are about to drop the column `drugLicense` on the `CompanySettings` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `CompanySettings` table. All the data in the column will be lost.
  - Added the required column `company_name` to the `CompanySettings` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CompanySettings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "company_name" TEXT NOT NULL,
    "display_name" TEXT,
    "website" TEXT,
    "gstin" TEXT,
    "drug_license" TEXT,
    "pan" TEXT,
    "fssai" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "address2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "country" TEXT
);
INSERT INTO "new_CompanySettings" ("address", "address2", "city", "country", "email", "fssai", "gstin", "id", "pan", "phone", "state", "website", "zip") SELECT "address", "address2", "city", "country", "email", "fssai", "gstin", "id", "pan", "phone", "state", "website", "zip" FROM "CompanySettings";
DROP TABLE "CompanySettings";
ALTER TABLE "new_CompanySettings" RENAME TO "CompanySettings";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
