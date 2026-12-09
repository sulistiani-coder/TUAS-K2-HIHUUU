import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.pesanan.count()) === 0) {
    await prisma.pesanan.createMany({
      data: [
        { namaPelanggan: 'Budi', menuId: 1, jumlah: 2, catatan: 'Pedas sedang' },
        { namaPelanggan: 'Sari', menuId: 3, jumlah: 1, status: 'selesai' },
        { namaPelanggan: 'Andi', menuId: 2, jumlah: 3, status: 'diantar' },
      ],
    });
  }
  console.log('Seed selesai');
}

main().finally(() => prisma.$disconnect());