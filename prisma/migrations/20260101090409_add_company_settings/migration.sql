-- CreateTable
CREATE TABLE "CompanySettings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "companyName" TEXT NOT NULL,
    "displayName" TEXT,
    "website" TEXT,
    "gstin" TEXT,
    "drugLicense" TEXT,
    "pan" TEXT,
    "fssai" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "address2" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "country" TEXT,
    "updatedAt" DATETIME NOT NULL
);
