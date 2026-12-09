import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateUlasanDto {
  @IsInt() menuId: number;
  @IsInt() @Min(1) @Max(5) rating: number;
  @IsOptional() @IsString() komentar?: string;
}