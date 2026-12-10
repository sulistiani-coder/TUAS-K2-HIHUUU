import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, Version,
} from '@nestjs/common';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { MenuService } from './menu.service';

// Autentikasi dan role diperiksa di API Gateway, bukan di service ini.
@Controller('menu')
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
  create(@Body() dto: CreateMenuDto) {
    return this.menu.create(dto);
  }

  @Version(['1', '2'])
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMenuDto) {
    return this.menu.update(id, dto);
  }

  @Version(['1', '2'])
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.menu.remove(id);
  }
}