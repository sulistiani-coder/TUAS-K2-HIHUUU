import {
  CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import type { AccessRules } from './access.decorator';

@Injectable()
export class GatewayAuthGuard implements CanActivate {
  constructor(private reflector: Reflector, private jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // REST dan GraphQL sama-sama lewat guard ini
    const isGql = context.getType<string>() === 'graphql';
    const req = isGql
      ? GqlExecutionContext.create(context).getContext().req
      : context.switchToHttp().getRequest();

    const rules = this.reflector.getAllAndOverride<AccessRules>('access', [
      context.getHandler(),
      context.getClass(),
    ]);
    const rule = (isGql ? rules?.['*'] : (rules?.[req.method] ?? rules?.['*'])) ?? [];
    if (rule === 'public') return true;

    // 1) Verifikasi token: signature + expired
    const [type, token] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ada');
    }
    try {
      req.user = await this.jwt.verifyAsync(token);
    } catch (e: any) {
      throw new UnauthorizedException(
        e?.name === 'TokenExpiredError' ? 'Token kedaluwarsa' : 'Token tidak valid',
      );
    }

    // 2) Cek role
    const roles = rule as string[];
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      throw new ForbiddenException('Role kamu tidak punya akses ke endpoint ini');
    }
    return true;
  }
}