import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('Menu')
export class MenuModel {
  @Field(() => Int) id: number;
  @Field() nama: string;
  @Field(() => Int) harga: number;
  @Field() kategori: string;
  @Field(() => String, { nullable: true }) deskripsi?: string;
  @Field() tersedia: boolean;
}