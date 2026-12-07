import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CompositionController } from './composition.controller';
import { ProxyController } from './proxy.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  // PENTING: CompositionController harus sebelum ProxyController,
  // supaya /menu/:id/lengkap tidak "ketangkap" proxy menu biasa.
  controllers: [CompositionController, ProxyController],
})
export class AppModule {}