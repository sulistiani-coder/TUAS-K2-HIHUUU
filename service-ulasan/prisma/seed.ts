import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.ulasan.count()) === 0) {
    await prisma.ulasan.createMany({
      data: [
        { menuId: 1, rating: 5, komentar: 'Pedasnya pas, enak banget' },
        { menuId: 1, rating: 4, komentar: 'Porsinya besar' },
        { menuId: 2, rating: 5, komentar: 'Segar' },
        { menuId: 3, rating: 4 },
      ],
    });
  }
  console.log('Seed selesai');
}

main().finally(() => prisma.$disconnect());