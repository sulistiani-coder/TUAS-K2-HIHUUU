import { All, Controller, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Access } from './auth/access.decorator';
import { AUTH_URL, MENU_URL, PESANAN_URL, ULASAN_URL } from './services';

// Teruskan request apa adanya ke service tujuan
async function forward(req: Request, res: Response, base: string) {
  const headers: Record<string, string> = {};
  if (req.headers.authorization) headers['authorization'] = req.headers.authorization;

  // Identitas user hasil verifikasi gateway (bukan dari client)
  const user = (req as any).user;
  if (user) {
    headers['x-user-id'] = String(user.sub);
    headers['x-user-role'] = String(user.role);
  }

  const hasBody = !['GET', 'HEAD'].includes(req.method);
  if (hasBody) headers['content-type'] = 'application/json';

  try {
    const r = await fetch(base + req.originalUrl, {
      method: req.method,
      headers,
      body: hasBody ? JSON.stringify(req.body ?? {}) : undefined,
    });
    const text = await r.text();
    res
      .status(r.status)
      .type(r.headers.get('content-type') ?? 'application/json')
      .send(text);
  } catch {
    res.status(502).json({ message: `Service di ${base} tidak bisa dihubungi` });
  }
}

@Controller()
export class ProxyController {
  // Auth: terbuka untuk semua (register, login, refresh, logout)
  @Access({ '*': 'public' })
  @All(['auth/register', 'auth/login', 'auth/refresh', 'auth/logout'])
  auth(@Req() req: Request, @Res() res: Response) {
    return forward(req, res, AUTH_URL());
  }

  // Menu: semua user login boleh lihat, hanya admin yang boleh ubah
  @Access({ GET: [], '*': ['admin'] })
  @All(['v1/menu', 'v1/menu/*path', 'v2/menu', 'v2/menu/*path'])
  menu(@Req() req: Request, @Res() res: Response) {
    return forward(req, res, MENU_URL());
  }

  // Pesanan: user login boleh lihat dan membuat, selebihnya admin
  @Access({ GET: [], POST: [], '*': ['admin'] })
  @All(['v1/pesanan', 'v1/pesanan/*path', 'v2/pesanan', 'v2/pesanan/*path'])
  pesanan(@Req() req: Request, @Res() res: Response) {
    return forward(req, res, PESANAN_URL());
  }

  // Ulasan: user login boleh lihat dan menulis, selebihnya admin
  @Access({ GET: [], POST: [], '*': ['admin'] })
  @All(['v1/ulasan', 'v1/ulasan/*path', 'v2/ulasan', 'v2/ulasan/*path'])
  ulasan(@Req() req: Request, @Res() res: Response) {
    return forward(req, res, ULASAN_URL());
  }
}