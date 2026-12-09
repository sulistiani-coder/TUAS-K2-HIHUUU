import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query, Version,
} from '@nestjs/common';
import { CreatePesananDto } from './dto/create-pesanan.dto';
import { UpdatePesananDto } from './dto/update-pesanan.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { PesananService } from './pesanan.service';

const toNum = (v?: string) => (v && !isNaN(Number(v)) ? Number(v) : undefined);

@Controller('pesanan')
export class PesananController {
  constructor(private pesanan: PesananService) {}

  @Version('1')
  @Get()
  findAllV1() {
    return this.pesanan.findAll();
  }

  @Version('2')
  @Get()
  findAllV2(
    @Query('status') status?: string,
    @Query('menuId') menuId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.pesanan.findAllPaged({
      status,
      menuId: toNum(menuId),
      page: Math.max(1, Number(page) || 1),
      limit: Math.min(100, Math.max(1, Number(limit) || 10)),
    });
  }

  @Version(['1', '2'])
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pesanan.findOne(id);
  }

  @Version(['1', '2'])
  @Post()
  create(@Body() dto: CreatePesananDto) {
    return this.pesanan.create(dto);
  }

  @Version(['1', '2'])
  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePesananDto) {
    return this.pesanan.update(id, dto);
  }

  @Version(['1', '2'])
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateStatusDto) {
    return this.pesanan.updateStatus(id, dto.status);
  }

  @Version(['1', '2'])
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.pesanan.remove(id);
  }
}