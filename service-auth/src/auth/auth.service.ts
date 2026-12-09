import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

const REFRESH_HARI = 7;
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(username: string, password: string) {
    const ada = await this.prisma.user.findUnique({ where: { username } });
    if (ada) throw new ConflictException('Username sudah dipakai');

    const user = await this.prisma.user.create({
      data: { username, password: await bcrypt.hash(password, 10), role: 'pelanggan' },
    });
    return { id: user.id, username: user.username, role: user.role };
  }

  async login(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Username atau password salah');
    }
    return this.buatToken(user);
  }

  async refresh(refreshToken: string) {
    const saved = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(refreshToken) },
      include: { user: true },
    });
    if (!saved || saved.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token tidak valid atau sudah kedaluwarsa');
    }
    // rotasi: refresh token lama dihapus, diganti yang baru
    await this.prisma.refreshToken.delete({ where: { id: saved.id } });
    return this.buatToken(saved.user);
  }

  async logout(refreshToken: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { tokenHash: sha256(refreshToken) },
    });
    return { message: 'Logout berhasil' };
  }

  private async buatToken(user: { id: number; username: string; role: string }) {
    const access_token = await this.jwt.signAsync({
      sub: user.id,
      username: user.username,
      role: user.role,
    });
    const refresh_token = randomBytes(48).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: sha256(refresh_token),
        userId: user.id,
        expiresAt: new Date(Date.now() + REFRESH_HARI * 24 * 60 * 60 * 1000),
      },
    });
    return { access_token, refresh_token, role: user.role, expires_in: 900 };
  }
}