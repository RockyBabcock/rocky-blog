// Offline export, run explicitly when the masthead, site identity or opening plate changes.
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';
import { rbOutline } from '../lib/brand';
import type { SiteBasicConfig } from '../lib/config/types';
import { resolveCoverGallery, selectCoverEntry } from '../lib/media/cover-gallery-core';

const { site }: { site: SiteBasicConfig } = parse(await readFile('config/site.yaml', 'utf8'));
const manifest = JSON.parse(await readFile('src/lib/media/cover-gallery.json', 'utf8'));
const files = new Set((await readdir('public/img/gallery')).map((name) => `/img/gallery/${name}`));
const photo = selectCoverEntry('homepage', resolveCoverGallery(manifest.entries, files));
if (!photo) throw new Error('No verified local cover for the share card');

const font = async (style: string) =>
  (
    await readFile(`node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-${style}.woff2`)
  ).toString('base64');
const background = (await readFile(`public${photo.file}`)).toString('base64');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face{font-family:Display;src:url(data:font/woff2;base64,${await font('normal')});font-weight:300 700}
    @font-face{font-family:Display;src:url(data:font/woff2;base64,${await font('italic')});font-weight:300 700;font-style:italic}
    body{margin:0;background:#10202a;color:#fff9eb}
    img{position:absolute;width:1570px;top:-180px;left:0;z-index:-2}
    body:before{position:absolute;content:"";inset:0;background:linear-gradient(95deg,#071716e6,#08151a70 49%,transparent 82%),linear-gradient(0deg,#07101ee6,transparent 42%);z-index:-1}
    header,footer{position:absolute;left:72px;right:72px;display:flex;align-items:center}
    header{top:61px;gap:20px;text-transform:uppercase;letter-spacing:5px;font:700 24px Display}
    main{position:absolute;top:162px;left:67px;font:700 162px/.82 Display;letter-spacing:-6px}
    em{display:block;font-weight:550}
    em:after{display:inline-block;content:"";background:#ffb471;width:17px;height:17px;border-radius:50%;margin-left:9px}
    footer{bottom:53px;font:18px monospace;letter-spacing:2px}
    hr{flex:1;border:none;border-top:1px solid #ffe8cb88;margin:0 26px}
    small{font:14px monospace;letter-spacing:1px;text-transform:uppercase}
  </style>
  <img src="data:image/webp;base64,${background}" />
  <header><svg width="48" viewBox="0 0 40 32"><path fill="currentColor" fill-rule="evenodd" d="${rbOutline}"/></svg><span></span></header>
  <main><span></span><em></em></main>
  <footer><span></span><hr/><small></small></footer>`);
  const [first, ...last] = site.name.split(' ');
  for (const [selector, value] of Object.entries({
    'header span': site.title,
    'main span': first,
    em: last.join(' '),
    'footer span': new URL(site.url).hostname,
    small: `${photo.photographer} · ${photo.provider}`,
  })) {
    await page.locator(selector).evaluate((node, text) => {
      node.textContent = text;
    }, value);
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await document.images[0].decode();
  });
  await page.screenshot({ path: 'public/rocky-blog.jpg', quality: 92 });
} finally {
  await browser.close();
}
