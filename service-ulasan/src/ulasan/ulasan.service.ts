import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUlasanDto } from './dto/create-ulasan.dto';
import { UpdateUlasanDto } from './dto/update-ulasan.dto';

@Injectable()
export class UlasanService {
  constructor(private prisma: PrismaService) {}

  // v1: list sederhana (boleh difilter per menu)
  findAll(menuId?: number) {
    return this.prisma.ulasan.findMany({
      where: menuId ? { menuId } : {},
      orderBy: { id: 'asc' },
    });
  }

  // v2: pagination + rata-rata rating
  async findAllPaged(opts: { menuId?: number; page: number; limit: number }) {
    const where = opts.menuId ? { menuId: opts.menuId } : {};
    const [data, total, avg] = await Promise.all([
      this.prisma.ulasan.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (opts.page - 1) * opts.limit,
        take: opts.limit,
      }),
      this.prisma.ulasan.count({ where }),
      this.prisma.ulasan.aggregate({ where, _avg: { rating: true } }),
    ]);
    return {
      data,
      meta: {
        total,
        page: opts.page,
        limit: opts.limit,
        totalPages: Math.ceil(total / opts.limit),
        rataRataRating: avg._avg.rating,
      },
    };
  }

  async findOne(id: number) {
    const ulasan = await this.prisma.ulasan.findUnique({ where: { id } });
    if (!ulasan) throw new NotFoundException(`Ulasan ${id} tidak ditemukan`);
    return ulasan;
  }

  create(dto: CreateUlasanDto) {
    return this.prisma.ulasan.create({ data: dto });
  }

  async update(id: number, dto: UpdateUlasanDto) {
    await this.findOne(id);
    return this.prisma.ulasan.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.ulasan.delete({ where: { id } });
  }
}