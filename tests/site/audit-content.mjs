// Run after astro build. Inspect what a reader can reach, independent of the source partitioner.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { parse } from 'parse5';

const retired = ['hello-world', 'custom-keywords', 'toc-no-numbering', 'note/encrypted-post-demo', 'oshi-no-ko-season-2'];
const aboutTitles = new Set();

function inspect(path) {
  const root = parse(readFileSync(`dist${path}/index.html`, 'utf8'));
  const cards = [];
  const latest = [];
  const featured = [];
  const links = new Set();
  const note = [];
  let latestIndex;
  let title;
  function walk(node, group, link) {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    if (node.tagName === 'title' && !title) title = node.childNodes[0]?.value;
    if (node.tagName === 'a') {
      link = attrs.href;
      links.add(link);
      const classes = (attrs.class ?? '').split(/\s+/);
      if (classes.includes('note-side')) note.push(link);
      if (group === latest && classes.includes('editorial-section-link')) latestIndex = link;
    }
    if ('data-home-latest' in attrs) group = latest;
    if ('data-home-featured' in attrs) group = featured;
    if ('data-card-variant' in attrs && !group) group = cards;
    if (group && 'data-morph' in attrs && link) group.push(link);
    for (const child of node.childNodes ?? []) walk(child, group, link);
  }
  walk(root);
  return { cards, latest, featured, links, title, note, latestIndex };
}

for (const prefix of ['', '/en', '/ja', '/fr']) {
  const home = inspect(prefix);
  const index = inspect(`${prefix}/posts`);
  const about = inspect(`${prefix}/about`);
  aboutTitles.add(about.title);
  for (const target of ['/archives', '/tags', '/shelf']) assert(about.links.has(prefix + target), prefix + target);
  for (const slug of retired) assert(!existsSync(`dist${prefix}/post/${slug}/index.html`), slug);
  assert(home.latest.length && home.featured.length, `Missing homepage cards at ${prefix}/`);
  assert.equal(home.latestIndex, `${prefix}/posts`);
  for (const link of home.note) {
    assert(link.startsWith(`${prefix}/post/`), link);
    assert(existsSync(`dist${link}/index.html`), link);
  }
  // The standalone index includes pinned cards before the regular stream.
  assert.deepEqual(index.cards.slice(-home.latest.length), home.latest);
  const seen = new Set([...home.featured, ...home.latest]);
  assert.equal(seen.size, home.featured.length + home.latest.length);
  for (const dir of readdirSync(`dist${prefix}/posts`).filter((name) => /^\d+$/.test(name))) {
    const { cards } = inspect(`${prefix}/posts/${dir}`);
    assert(cards.length, `Empty page ${dir}`);
    for (const href of cards) {
      assert(!seen.has(href), `Repeated article on page ${dir}: ${href}`);
      seen.add(href);
    }
  }
  console.log(`${prefix || '/'} — ${seen.size} distinct featured and paginated articles`);
}
assert.equal(aboutTitles.size, 4, 'Expected a localized About title for each language');
