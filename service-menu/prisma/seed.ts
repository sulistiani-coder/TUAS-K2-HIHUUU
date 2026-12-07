import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const users = [
    { username: 'admin', password: 'admin123', role: 'admin' },
    { username: 'pelanggan', password: 'pelanggan123', role: 'pelanggan' },
  ];
  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: {},
      create: { ...u, password: await bcrypt.hash(u.password, 10) },
    });
  }

  const count = await prisma.menu.count();
  if (count === 0) {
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
