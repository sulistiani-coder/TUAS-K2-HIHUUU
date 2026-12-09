import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export const STATUS_PESANAN = ['diproses', 'diantar', 'selesai', 'dibatalkan'];

export class CreatePesananDto {
  @IsString() namaPelanggan: string;
  @IsInt() menuId: number;
  @IsInt() @Min(1) jumlah: number;
  @IsOptional() @IsString() catatan?: string;
  @IsOptional() @IsIn(STATUS_PESANAN) status?: string;
}