#!/usr/bin/env node
/**
 * 本地预览构建产物（等价于线上 nginx 行为），无需部署即可看效果
 *   pnpm build && pnpm serve:dist   → 本地预览构建产物
 *
 * 特性：
 *  - 自动从 dist/index.html 识别 base 前缀（/web-ui/、/roadsaas/ 等）
 *  - 找不到静态资源时回落 index.html（SPA）
 */
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';

const CONFIG = JSON.parse(await readFile(resolve(process.cwd(), 'app.config.json'), 'utf8'));
const distDir = resolve(process.cwd(), CONFIG.app?.dist ?? 'webapp/dist');
const port = Number(process.env.PORT || 4173);

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

async function detectMount() {
  if (process.env.MOUNT) return process.env.MOUNT.replace(/\/$/, '');
  try {
    const html = await readFile(join(distDir, 'index.html'), 'utf8');
    const match = /(?:src|href)="(\/[A-Za-z0-9_-]+\/)(?:jse|js|css)\//.exec(html);
    return (match?.[1] ?? '/').replace(/\/$/, '');
  } catch {
    return '/roadsaas';
  }
}

async function fileAt(p) {
  try {
    const s = await stat(p);
    return s.isFile() ? p : null;
  } catch {
    return null;
  }
}

const mount = (await detectMount()) || '';

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);

  if (mount && pathname.startsWith(mount)) pathname = pathname.slice(mount.length) || '/';
  if (pathname === '') pathname = '/';

  const safePath = normalize(pathname).replace(/^(\.\.[\\/])+/, '');
  let file = await fileAt(join(distDir, safePath));
  if (!file) file = await fileAt(join(distDir, safePath, 'index.html'));
  if (!file) file = join(distDir, 'index.html'); // SPA fallback

  const ext = extname(file);
  res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, () => {
  console.log(`serving ${CONFIG.app?.dist ?? 'webapp/dist'} at http://localhost:${port}${mount}/`);
});
