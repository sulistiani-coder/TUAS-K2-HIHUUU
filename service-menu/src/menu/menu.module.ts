import { Module } from '@nestjs/common';
import { MenuController } from './menu.controller';
import { MenuResolver } from './menu.resolver';
import { MenuService } from './menu.service';

@Module({
  controllers: [MenuController],
  providers: [MenuService, MenuResolver],
  exports: [MenuService],
})
export class MenuModule {}