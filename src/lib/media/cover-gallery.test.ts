import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  COVER_GALLERY_PLACEHOLDER,
  resolveCoverGallery,
  selectCoverEntry,
  selectCoverPath,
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
  it('accepts a complete record and normalizes its local file path', () => {
    assert.equal(validateCoverGalleryEntry(validUnsplashEntry)?.file, '/img/gallery/misty-alpine-lake.webp');
  });

  it('rejects missing provenance, unsupported licenses, unsafe hosts, and invalid calendar dates', () => {
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, photographer: '' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, provider: 'random-site' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, license: 'cc-by-nc' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, sourceUrl: 'http://unsplash.com/photos/x' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, downloadUrl: 'https://example.com/photo.webp' }), null);
    assert.equal(validateCoverGalleryEntry({ ...validUnsplashEntry, verifiedAt: '2026-02-31' }), null);
  });

  it('only exposes unique entries whose local asset exists', () => {
    const duplicate = { ...validUnsplashEntry, id: 'other-lake' };
    const existing = resolveCoverGallery([validUnsplashEntry, duplicate], new Set(['/img/gallery/misty-alpine-lake.webp']));
    const missing = resolveCoverGallery([validUnsplashEntry], new Set());
    assert.equal(existing.length, 1);
    assert.equal(missing.length, 0);
  });

  it('prefers photos matching article tags while staying deterministic', () => {
    const lake = validateCoverGalleryEntry(validUnsplashEntry);
    const desert = validateCoverGalleryEntry({
      ...validUnsplashEntry,
      id: 'desert-dunes',
      fileName: 'desert-dunes',
      title: 'Desert dunes',
      tags: ['desert', 'sand', 'landscape'],
    });
    assert.ok(lake);
    assert.ok(desert);
    const entries = [lake, desert];
    assert.equal(selectCoverEntry('article-1', entries, ['DESERT'])?.id, 'desert-dunes');
    assert.equal(selectCoverPath('article-1', entries, ['desert']), '/img/gallery/desert-dunes.webp');
    assert.equal(
      selectCoverEntry('article-1', entries, ['unmatched'])?.id,
      selectCoverEntry('article-1', entries, ['unmatched'])?.id,
    );
  });

  it('returns undefined for an empty gallery and retains the neutral fallback path', () => {
    assert.equal(selectCoverEntry('anything', []), undefined);
    assert.equal(COVER_GALLERY_PLACEHOLDER, '/img/gallery/_placeholder.svg');
  });
});
