import { IsIn } from 'class-validator';
import { STATUS_PESANAN } from './create-pesanan.dto';

export class UpdateStatusDto {
  @IsIn(STATUS_PESANAN) status: string;
}