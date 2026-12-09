import { HttpException } from '@nestjs/common';

// Panggil service lain. Error dari service diteruskan apa adanya.
export async function call(
  base: string,
  path: string,
  opts: { method?: string; body?: any; headers?: Record<string, string> } = {},
) {
  let r: Response;
  try {
    r = await fetch(base + path, {
      method: opts.method ?? 'GET',
      headers: {
        ...(opts.body ? { 'content-type': 'application/json' } : {}),
        ...opts.headers,
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new HttpException({ message: `Service di ${base} tidak bisa dihubungi` }, 502);
  }
  const text = await r.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }
  if (!r.ok) throw new HttpException(data ?? { message: 'Terjadi kesalahan' }, r.status);
  return data;
}

// Header yang diteruskan ke service: token + identitas user hasil verifikasi gateway
export function userHeaders(req: any): Record<string, string> {
  const h: Record<string, string> = {};
  if (req?.headers?.authorization) h['authorization'] = req.headers.authorization;
  if (req?.user) {
    h['x-user-id'] = String(req.user.sub);
    h['x-user-role'] = String(req.user.role);
  }
  return h;
}