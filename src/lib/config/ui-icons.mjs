// Node-only. Ship only the named UI glyphs, never whole Iconify collections.
import { globSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export function uiIcons(prefixes, site) {
  const names = new Set();
  function collect(source) {
    for (const [, name] of source.matchAll(/['"`](\w[\w-]*:[a-z0-9-]+)['"`]/g)) names.add(name);
  }
  collect(JSON.stringify(site));
  for (const file of globSync('src/**/*.{ts,tsx}', { exclude: ['**/*.test.ts'] })) {
    collect(readFileSync(file, 'utf8'));
  }
  const glyphs = {};
  for (const prefix of prefixes) {
    const { icons, width, height } = require(`@iconify-json/${prefix}/icons.json`);
    for (const name of names) {
      if (!name.startsWith(`${prefix}:`)) continue;
      const icon = icons[name.split(':')[1]];
      if (icon) glyphs[name] = { width, height, ...icon };
    }
  }
  return glyphs;
}
