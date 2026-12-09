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
      create: {
        username: u.username,
        role: u.role,
        password: await bcrypt.hash(u.password, 10),
      },
    });
  }
  console.log('Seed selesai');
}

main().finally(() => prisma.$disconnect());