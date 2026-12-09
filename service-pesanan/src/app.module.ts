import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { PesananModule } from './pesanan/pesanan.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, PesananModule],
})
export class AppModule {}