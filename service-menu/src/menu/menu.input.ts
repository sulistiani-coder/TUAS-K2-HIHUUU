import { Field, InputType, Int } from '@nestjs/graphql';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

@InputType()
export class CreateMenuInput {
  @Field() @IsString() nama: string;
  @Field(() => Int) @IsInt() @Min(0) harga: number;
  @Field() @IsString() kategori: string;
  @Field(() => String, { nullable: true }) @IsOptional() @IsString() deskripsi?: string;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() tersedia?: boolean;
}

@InputType()
export class UpdateMenuInput {
  @Field({ nullable: true }) @IsOptional() @IsString() nama?: string;
  @Field(() => Int, { nullable: true }) @IsOptional() @IsInt() @Min(0) harga?: number;
  @Field({ nullable: true }) @IsOptional() @IsString() kategori?: string;
  @Field(() => String, { nullable: true }) @IsOptional() @IsString() deskripsi?: string;
  @Field({ nullable: true }) @IsOptional() @IsBoolean() tersedia?: boolean;
}