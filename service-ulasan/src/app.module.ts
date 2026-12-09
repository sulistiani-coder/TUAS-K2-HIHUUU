import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { UlasanModule } from './ulasan/ulasan.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, UlasanModule],
})
export class AppModule {}