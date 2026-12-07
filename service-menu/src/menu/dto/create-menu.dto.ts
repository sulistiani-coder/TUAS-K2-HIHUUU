import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateMenuDto {
  @IsString() nama: string;
  @IsInt() @Min(0) harga: number;
  @IsString() kategori: string;
  @IsOptional() @IsString() deskripsi?: string;
  @IsOptional() @IsBoolean() tersedia?: boolean;
}
