import { Field, Float, InputType, Int, ObjectType } from '@nestjs/graphql';

@ObjectType('Menu')
export class MenuType {
  @Field(() => Int) id: number;
  @Field() nama: string;
  @Field(() => Int) harga: number;
  @Field() kategori: string;
  @Field(() => String, { nullable: true }) deskripsi?: string;
  @Field() tersedia: boolean;
}

@ObjectType('Ulasan')
export class UlasanType {
  @Field(() => Int) id: number;
  @Field(() => Int) menuId: number;
  @Field(() => Int) rating: number;
  @Field(() => String, { nullable: true }) komentar?: string;
}

@ObjectType('Pesanan')
export class PesananType {
  @Field(() => Int) id: number;
  @Field() namaPelanggan: string;
  @Field(() => Int) menuId: number;
  @Field(() => Int) jumlah: number;
  @Field(() => String, { nullable: true }) catatan?: string;
  @Field() status: string;
}

// Hasil komposisi: menu + ulasan + rata-rata rating
@ObjectType('MenuLengkap')
export class MenuLengkapType extends MenuType {
  @Field(() => Float, { nullable: true }) rataRataRating?: number;
  @Field(() => Int) jumlahUlasan: number;
  @Field(() => [UlasanType]) ulasan: UlasanType[];
  @Field() ulasanTersedia: boolean;
}

@ObjectType('AuthPayload')
export class AuthPayloadType {
  @Field() accessToken: string;
  @Field() refreshToken: string;
  @Field() role: string;
  @Field(() => Int) expiresIn: number;
}

@ObjectType('User')
export class UserType {
  @Field(() => Int) id: number;
  @Field() username: string;
  @Field() role: string;
}

@InputType()
export class CreateMenuInput {
  @Field() nama: string;
  @Field(() => Int) harga: number;
  @Field() kategori: string;
  @Field(() => String, { nullable: true }) deskripsi?: string;
  @Field({ nullable: true }) tersedia?: boolean;
}

@InputType()
export class UpdateMenuInput {
  @Field({ nullable: true }) nama?: string;
  @Field(() => Int, { nullable: true }) harga?: number;
  @Field({ nullable: true }) kategori?: string;
  @Field(() => String, { nullable: true }) deskripsi?: string;
  @Field({ nullable: true }) tersedia?: boolean;
}

@InputType()
export class CreateUlasanInput {
  @Field(() => Int) menuId: number;
  @Field(() => Int) rating: number;
  @Field(() => String, { nullable: true }) komentar?: string;
}

@InputType()
export class CreatePesananInput {
  @Field() namaPelanggan: string;
  @Field(() => Int) menuId: number;
  @Field(() => Int) jumlah: number;
  @Field(() => String, { nullable: true }) catatan?: string;
}