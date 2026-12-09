import { PartialType } from '@nestjs/mapped-types';
import { CreateUlasanDto } from './create-ulasan.dto';

export class UpdateUlasanDto extends PartialType(CreateUlasanDto) {}