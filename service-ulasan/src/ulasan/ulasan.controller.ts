import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query, Version,
} from '@nestjs/common';
import { CreateUlasanDto } from './dto/create-ulasan.dto';
import { UpdateUlasanDto } from './dto/update-ulasan.dto';
import { UlasanService } from './ulasan.service';

const toNum = (v?: string) => (v && !isNaN(Number(v)) ? Number(v) : undefined);

@Controller('ulasan')
export class UlasanController {
  constructor(private ulasan: UlasanService) {}

  @Version('1')
  @Get()
  findAllV1(@Query('menuId') menuId?: string) {
    return this.ulasan.findAll(toNum(menuId));
  }

  @Version('2')
  @Get()
  findAllV2(
    @Query('menuId') menuId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.ulasan.findAllPaged({
      menuId: toNum(menuId),
      page: Math.max(1, Number(page) || 1),
      limit: Math.min(100, Math.max(1, Number(limit) || 10)),
    });
  }

  @Version(['1', '2'])
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ulasan.findOne(id);
  }

  @Version(['1', '2'])
  @Post()
  create(@Body() dto: CreateUlasanDto) {
    return this.ulasan.create(dto);
  }

  @Version(['1', '2'])
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUlasanDto) {
    return this.ulasan.update(id, dto);
  }

  @Version(['1', '2'])
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ulasan.remove(id);
  }
}