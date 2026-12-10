import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.menu.count()) === 0) {
    await prisma.menu.createMany({
      data: [
        { nama: 'Ayam Taliwang', harga: 35000, kategori: 'makanan', deskripsi: 'Ayam bakar pedas khas Lombok' },
        { nama: 'Plecing Kangkung', harga: 12000, kategori: 'makanan', deskripsi: 'Kangkung dengan sambal tomat' },
        { nama: 'Es Teh Manis', harga: 5000, kategori: 'minuman' },
        { nama: 'Beberuk Terong', harga: 10000, kategori: 'makanan', tersedia: false },
      ],
    });
  }
  console.log('Seed selesai');
}

main().finally(() => prisma.$disconnect());