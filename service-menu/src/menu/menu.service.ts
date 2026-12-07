import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  // v1: list sederhana
  findAll() {
    return this.prisma.menu.findMany({ orderBy: { id: 'asc' } });
  }

  // v2: filter + pagination
  async findAllPaged(opts: { kategori?: string; search?: string; page: number; limit: number }) {
    const where: any = {};
    if (opts.kategori) where.kategori = opts.kategori;
    if (opts.search) where.nama = { contains: opts.search };

    const [data, total] = await Promise.all([
      this.prisma.menu.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
      }),
      this.prisma.menu.count({ where }),
    ]);
    return {
      data,
      meta: { total, page: opts.page, limit: opts.limit, totalPages: Math.ceil(total / opts.limit) },
    };
  }

  async findOne(id: number) {
    const menu = await this.prisma.menu.findUnique({ where: { id } });
    if (!menu) throw new NotFoundException(`Menu ${id} tidak ditemukan`);
    return menu;
  }

  create(dto: CreateMenuDto) {
    return this.prisma.menu.create({ data: dto });
  }

  async update(id: number, dto: UpdateMenuDto) {
    await this.findOne(id);
    return this.prisma.menu.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.menu.delete({ where: { id } });
  }
}
