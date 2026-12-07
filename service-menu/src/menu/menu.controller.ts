import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, UseGuards, Version,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuService } from './menu.service';

// Semua endpoint wajib login. Tulis (POST/PUT/DELETE) hanya role "admin".
@Controller('menu')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MenuController {
  constructor(private menu: MenuService) {}

  @Version('1')
  @Get()
  findAllV1() {
    return this.menu.findAll();
  }

  @Version('2')
  @Get()
  findAllV2(
    @Query('kategori') kategori?: string,
    @Query('search') search?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.menu.findAllPaged({
      kategori,
      search,
      page: Math.max(1, Number(page) || 1),
      limit: Math.min(100, Math.max(1, Number(limit) || 10)),
    });
  }

  @Version(['1', '2'])
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menu.findOne(id);
  }

  @Version(['1', '2'])
  @Post()
  @Roles('admin')
  create(@Body() dto: CreateMenuDto) {
    return this.menu.create(dto);
  }

  @Version(['1', '2'])
  @Put(':id')
  @Roles('admin')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    return this.menu.update(id, dto);
  }

  @Version(['1', '2'])
  @Delete(':id')
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.menu.remove(id);
  }
}
