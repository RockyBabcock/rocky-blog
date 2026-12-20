// Production-only smoke test. Fulfil from dist so missing icon/CDN fallbacks stay visible.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'yaml';

const root = resolve('dist');
export const origin = new URL(parse(readFileSync('config/site.yaml', 'utf8')).site.url).origin;
const files = new Map();
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  files.set(`/${relative(root, file).replaceAll('\\', '/')}`, file);
}

export async function serveDist(page) {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = decodeURIComponent(url.pathname);
    const file = files.get(path) ?? files.get(`${path.replace(/\/$/, '')}/index.html`);
    return file ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: '' });
  });
}
