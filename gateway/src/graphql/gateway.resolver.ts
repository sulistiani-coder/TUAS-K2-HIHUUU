import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Access } from '../auth/access.decorator';
import { CompositionService } from '../composition.service';
import { call, userHeaders } from '../http';
import { AUTH_URL, MENU_URL, PESANAN_URL, ULASAN_URL } from '../services';
import {
  AuthPayloadType, CreateMenuInput, CreatePesananInput, CreateUlasanInput,
  MenuLengkapType, MenuType, PesananType, UlasanType, UpdateMenuInput, UserType,
} from './types';

const toPayload = (r: any) => ({
  accessToken: r.access_token,
  refreshToken: r.refresh_token,
  role: r.role,
  expiresIn: r.expires_in,
});

// Di GraphQL, semua operasi memakai kunci '*' pada @Access
@Resolver()
export class GatewayResolver {
  constructor(private composition: CompositionService) {}

  // ---------- AUTH (publik) ----------
  @Access({ '*': 'public' })
  @Mutation(() => AuthPayloadType)
  async login(@Args('username') username: string, @Args('password') password: string) {
    return toPayload(await call(AUTH_URL(), '/auth/login', { method: 'POST', body: { username, password } }));
  }

  @Access({ '*': 'public' })
  @Mutation(() => UserType)
  register(@Args('username') username: string, @Args('password') password: string) {
    return call(AUTH_URL(), '/auth/register', { method: 'POST', body: { username, password } });
  }

  @Access({ '*': 'public' })
  @Mutation(() => AuthPayloadType)
  async refreshToken(@Args('refreshToken') refreshToken: string) {
    return toPayload(
      await call(AUTH_URL(), '/auth/refresh', { method: 'POST', body: { refresh_token: refreshToken } }),
    );
  }

  // ---------- MENU ----------
  @Access({ '*': [] })
  @Query(() => [MenuType])
  menus(@Context() ctx: any) {
    return call(MENU_URL(), '/v1/menu', { headers: userHeaders(ctx.req) });
  }

  @Access({ '*': [] })
  @Query(() => MenuType)
  menu(@Args('id', { type: () => Int }) id: number, @Context() ctx: any) {
    return call(MENU_URL(), `/v1/menu/${id}`, { headers: userHeaders(ctx.req) });
  }

  // Komposisi: menu + ulasan + rata-rata rating
  @Access({ '*': [] })
  @Query(() => MenuLengkapType)
  menuLengkap(@Args('id', { type: () => Int }) id: number, @Context() ctx: any) {
    return this.composition.menuLengkap(id, userHeaders(ctx.req));
  }

  @Access({ '*': ['admin'] })
  @Mutation(() => MenuType)
  createMenu(@Args('input') input: CreateMenuInput, @Context() ctx: any) {
    return call(MENU_URL(), '/v1/menu', { method: 'POST', body: input, headers: userHeaders(ctx.req) });
  }

  @Access({ '*': ['admin'] })
  @Mutation(() => MenuType)
  updateMenu(
    @Args('id', { type: () => Int }) id: number,
    @Args('input') input: UpdateMenuInput,
    @Context() ctx: any,
  ) {
    return call(MENU_URL(), `/v1/menu/${id}`, { method: 'PUT', body: input, headers: userHeaders(ctx.req) });
  }

  @Access({ '*': ['admin'] })
  @Mutation(() => MenuType)
  deleteMenu(@Args('id', { type: () => Int }) id: number, @Context() ctx: any) {
    return call(MENU_URL(), `/v1/menu/${id}`, { method: 'DELETE', headers: userHeaders(ctx.req) });
  }

  // ---------- ULASAN ----------
  @Access({ '*': [] })
  @Query(() => [UlasanType])
  ulasanByMenu(@Args('menuId', { type: () => Int }) menuId: number, @Context() ctx: any) {
    return call(ULASAN_URL(), `/v1/ulasan?menuId=${menuId}`, { headers: userHeaders(ctx.req) });
  }

  @Access({ '*': [] })
  @Mutation(() => UlasanType)
  createUlasan(@Args('input') input: CreateUlasanInput, @Context() ctx: any) {
    return call(ULASAN_URL(), '/v1/ulasan', { method: 'POST', body: input, headers: userHeaders(ctx.req) });
  }

  // ---------- PESANAN ----------
  @Access({ '*': [] })
  @Query(() => [PesananType])
  pesananList(@Context() ctx: any) {
    return call(PESANAN_URL(), '/v1/pesanan', { headers: userHeaders(ctx.req) });
  }

  @Access({ '*': [] })
  @Query(() => PesananType)
  pesanan(@Args('id', { type: () => Int }) id: number, @Context() ctx: any) {
    return call(PESANAN_URL(), `/v1/pesanan/${id}`, { headers: userHeaders(ctx.req) });
  }

  @Access({ '*': [] })
  @Mutation(() => PesananType)
  createPesanan(@Args('input') input: CreatePesananInput, @Context() ctx: any) {
    return call(PESANAN_URL(), '/v1/pesanan', { method: 'POST', body: input, headers: userHeaders(ctx.req) });
  }

  @Access({ '*': ['admin'] })
  @Mutation(() => PesananType)
  updatePesananStatus(
    @Args('id', { type: () => Int }) id: number,
    @Args('status') status: string,
    @Context() ctx: any,
  ) {
    return call(PESANAN_URL(), `/v1/pesanan/${id}/status`, {
      method: 'PATCH',
      body: { status },
      headers: userHeaders(ctx.req),
    });
  }
}