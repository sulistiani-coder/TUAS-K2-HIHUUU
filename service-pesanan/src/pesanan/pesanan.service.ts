import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePesananDto } from './dto/create-pesanan.dto';
import { UpdatePesananDto } from './dto/update-pesanan.dto';

@Injectable()
export class PesananService {
  constructor(private prisma: PrismaService) {}

  // v1: list sederhana
  findAll() {
    return this.prisma.pesanan.findMany({ orderBy: { id: 'asc' } });
  }

  // v2: filter status/menu + pagination
  async findAllPaged(opts: { status?: string; menuId?: number; page: number; limit: number }) {
    const where: any = {};
    if (opts.status) where.status = opts.status;
    if (opts.menuId) where.menuId = opts.menuId;

    const [data, total] = await Promise.all([
      this.prisma.pesanan.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
      }),
      this.prisma.pesanan.count({ where }),
    ]);
    return {
      data,
      meta: { total, page: opts.page, limit: opts.limit, totalPages: Math.ceil(total / opts.limit) },
    };
  }

  async findOne(id: number) {
    const pesanan = await this.prisma.pesanan.findUnique({ where: { id } });
    if (!pesanan) throw new NotFoundException(`Pesanan ${id} tidak ditemukan`);
    return pesanan;
  }

  create(dto: CreatePesananDto) {
    return this.prisma.pesanan.create({ data: dto });
  }

  async update(id: number, dto: UpdatePesananDto) {
    await this.findOne(id);
    return this.prisma.pesanan.update({ where: { id }, data: dto });
  }

  async updateStatus(id: number, status: string) {
    await this.findOne(id);
    return this.prisma.pesanan.update({ where: { id }, data: { status } });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.pesanan.delete({ where: { id } });
  }
}