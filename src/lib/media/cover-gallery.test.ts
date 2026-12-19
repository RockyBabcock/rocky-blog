import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  COVER_GALLERY_PLACEHOLDER,
  resolveCoverGallery,
  selectCoverEntry,
  selectCoverPath,
  selectHomePlates,
  validateCoverGalleryEntry,
} from './cover-gallery-core';

const validUnsplashEntry = {
  id: 'misty-alpine-lake',
  fileName: 'misty-alpine-lake',
  title: 'Misty alpine lake',
  alt: 'A quiet alpine lake beneath a clouded mountain ridge',
  tags: ['mountain', 'lake', 'mist'],
  photographer: 'Example Photographer',
  provider: 'unsplash',
  sourceUrl: 'https://unsplash.com/photos/example-photo',
  downloadUrl: 'https://images.unsplash.com/photo-example',
  license: 'unsplash',
  licenseUrl: 'https://unsplash.com/license',
  verifiedAt: '2026-11-28',
};

describe('cover gallery', () => {
  it('accepts a complete Unsplash record and normalizes its local file path', () => {
    assert.equal(validateCoverGalleryEntry(validUnsplashEntry)?.file, '/img/gallery/misty-alpine-lake.webp');
  });

  it('rejects missing provenance, remote-only assets, and unsupported licenses', () => {
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, photographer: '' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, provider: 'random-site' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, license: 'cc-by-nc' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, sourceUrl: 'http://unsplash.com/photos/x' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, downloadUrl: 'https://example.com/photo.webp' }), null);
  });

  it('only exposes entries whose local asset exists', () => {
    const existing = resolveCoverGallery([validUnsplashEntry], new Set(['/img/gallery/misty-alpine-lake.webp']));
    const missing = resolveCoverGallery([validUnsplashEntry], new Set());
    assert.equal(existing.length, 1);
    assert.equal(missing.length, 0);
  });

  it('drops duplicate ids and local filenames instead of rendering duplicate gallery entries', () => {
    const entries = resolveCoverGallery(
      [validUnsplashEntry, { ...validUnsplashEntry, fileName: 'duplicate-id' }, { ...validUnsplashEntry, id: 'second-id' }],
      new Set(['/img/gallery/misty-alpine-lake.webp', '/img/gallery/duplicate-id.webp']),
    );
    assert.equal(entries.length, 1);
    assert.equal(entries[0].id, 'misty-alpine-lake');
  });

  it('selects a stable cover for the same key and returns undefined for an empty gallery', () => {
    const entries = resolveCoverGallery(
      [validUnsplashEntry, { ...validUnsplashEntry, id: 'coastal-cliffs', fileName: 'coastal-cliffs' }],
      new Set(['/img/gallery/misty-alpine-lake.webp', '/img/gallery/coastal-cliffs.webp']),
    );
    assert.equal(selectCoverEntry('article:stable-slug', entries)?.file, selectCoverPath('article:stable-slug', entries));
    const stableSelection = selectCoverEntry('article:stable-slug', entries);
    assert.equal(stableSelection?.id, selectCoverEntry('article:stable-slug', entries)?.id);
    const distributedIds = new Set(
      ['article:stable-slug', 'article:another-slug', 'article:third-slug', 'article:fourth-slug'].map(
        (key) => selectCoverEntry(key, entries)?.id,
      ),
    );
    assert.equal(distributedIds.size, entries.length);
    assert.equal(selectCoverPath('anything', []), undefined);
    assert.equal(COVER_GALLERY_PLACEHOLDER, '/img/gallery/_placeholder.svg');
  });

  it('keeps every approved manifest record backed by a checked-in local WebP asset', async () => {
    const root = process.cwd();
    const manifest = JSON.parse(await readFile(resolve(root, 'src/lib/media/cover-gallery.json'), 'utf8')) as {
      version: number;
      entries: unknown[];
    };
    const galleryFiles = await readdir(resolve(root, 'public/img/gallery'));
    const localWebpFiles = new Set(
      galleryFiles.filter((file) => file.toLowerCase().endsWith('.webp')).map((file) => `/img/gallery/${file}`),
    );

    assert.equal(manifest.version, 1);
    assert.ok(manifest.entries.length > 0);
    const resolved = resolveCoverGallery(manifest.entries, localWebpFiles);
    assert.equal(resolved.length, manifest.entries.length);
    assert.equal(localWebpFiles.size, resolved.length);
    assert.equal(new Set(resolved.map((entry) => entry.id)).size, resolved.length);
    assert.ok(resolved.every((entry) => entry.file.endsWith('.webp')));

    const plates = selectHomePlates(resolved);
    assert.equal(plates.length, 3);
    assert.equal(plates[0], selectCoverEntry('homepage', resolved));
    assert.deepEqual(selectHomePlates([...plates].reverse()), plates);
    assert.equal(selectCoverEntry('homepage', plates.slice(1)), plates[1]);
    assert.deepEqual(selectHomePlates([]), []);

    const homepageKeys = [
      'homepage',
      'weekly',
      'life',
      'note',
      'note/front-end',
      'tools',
      'weekly-example-3',
      'getting-started',
      'astro-6-migration',
      'container-queries',
      'markdown-pipeline',
    ];
    const homepageSelections = homepageKeys.map((key) => selectCoverEntry(key, resolved)?.id);
    assert.equal(new Set(homepageSelections).size, homepageKeys.length);
  });
});
