-- CreateTable
CREATE TABLE "Pesanan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "namaPelanggan" TEXT NOT NULL,
    "menuId" INTEGER NOT NULL,
    "jumlah" INTEGER NOT NULL,
    "catatan" TEXT,
    "status" TEXT NOT NULL DEFAULT 'diproses',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
