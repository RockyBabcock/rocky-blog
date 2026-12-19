import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'parse5';
import { parse as parseYaml } from 'yaml';

function* references(node) {
  const attribute = node.tagName === 'a' || node.tagName === 'link' ? 'href' : 'src';
  if (['a', 'link', 'img', 'script', 'video', 'audio', 'source'].includes(node.tagName)) {
    const value = node.attrs.find((attr) => attr.name === attribute)?.value;
    if (value && !value.startsWith('#')) yield value;
    // Astro emits width/density descriptors for responsive images and preloads.
    const candidates = node.attrs.find((attr) => attr.name === 'srcset' || attr.name === 'imagesrcset')?.value;
    if (candidates) {
      for (const match of candidates.matchAll(/(?:^|,)[\t\n\r ]*([^\s,]+)\s+[\d.]+[wx](?=\s*(?:,|$))/g)) yield match[1];
    }
  }
  for (const child of node.childNodes ?? []) yield* references(child);
}

// Compare against a fixed inventory. Never fetch URLs or use link text as a filesystem path.
export function auditSite(directory, site) {
  const files = new Set(
    readdirSync(directory, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name)),
  );
  const origin = new URL(site).origin;
  const missing = new Map();
  let pages = 0;
  let checked = 0;
  for (const file of files) {
    if (!file.endsWith('.html')) continue;
    pages++;
    const source = relative(directory, file).replaceAll('\\', '/');
    const base = new URL(
      source
        .split('/')
        .map(encodeURIComponent)
        .join('/')
        .replace(/(^|\/)index\.html$/, '$1'),
      site,
    );
    for (const raw of references(parse(readFileSync(file, 'utf8')))) {
      let target = raw;
      try {
        const url = new URL(raw, base);
        if (url.origin !== origin || !['http:', 'https:'].includes(url.protocol)) continue;
        checked++;
        target = decodeURIComponent(url.pathname);
        const path = join(directory, target);
        if (files.has(path) || files.has(join(path, 'index.html'))) continue;
      } catch {
        // Report malformed URLs alongside missing files and keep scanning.
      }
      if (!missing.has(target)) missing.set(target, new Set());
      missing.get(target).add(source);
    }
  }
  if (!pages) throw new Error('No HTML pages found. Run pnpm build first.');
  return { pages, checked, missing };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = parseYaml(readFileSync('config/site.yaml', 'utf8'));
  const { pages, checked, missing } = auditSite('dist', config.site.url);
  console.log(`Checked ${checked} internal references across ${pages} pages. Missing targets: ${missing.size}`);
  for (const [target, sources] of missing) {
    console.error(`${target} (${sources.size} pages) ← ${[...sources].slice(0, 3).join(', ')}`);
  }
  if (missing.size) process.exitCode = 1;
}
