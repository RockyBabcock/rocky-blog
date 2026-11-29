# Rocky Blog — Cover Gallery & Image Licensing

## Purpose

The cover gallery is a local, curated media library for article covers, category images, series covers, and the site hero.

It replaces the old numbered anime / illustration cover set. All old files under `public/img/cover/` and the former anime-style header / weekly cover files have been removed from the site source.

The gallery is local-first: production pages render local assets and do not hotlink image CDNs at runtime.

## Current state

The manifest contains seven Unsplash photo records. Each original photo page was opened to check the photographer, the individual work, and the page's **Free to use under the Unsplash License** label. This verifies source-page metadata and the stated Unsplash license; it does **not** independently clear every possible third-party right depicted inside the image.

The seven optimized WebP binaries are **not yet present** in the current repository snapshot. `public/img/gallery/` currently contains only `_placeholder.svg`, an original abstract topographic surface that is **not a photograph**. The runtime therefore filters out all seven manifest records until their local files exist and displays the neutral placeholder.

Before committing an image binary, visually inspect the actual image for recognizable people, logos, trademarks, artwork, private-property restrictions, or other third-party-rights issues. Then run `pnpm gallery:sync` and `pnpm generate:lqips`. Keep manifest provenance even after the local binary has been generated.

The gallery is the single source of truth for default article, home hero, featured, category, and series covers. Legacy per-article `cover` values and optional YAML image overrides do not bypass the curated gallery.

## Folder and files

- `public/img/gallery/` — checked-in optimized WebP files.
- `public/img/gallery/_placeholder.svg` — neutral fallback when no verified photo is available.
- `src/lib/media/cover-gallery.json` — source metadata and license manifest.
- `src/lib/media/cover-gallery-core.ts` — pure provenance validation, filtering, and deterministic selection.
- `src/lib/media/cover-gallery.ts` — runtime gallery discovery plus `getCoverSelectionForKey()` / `getCoverForKey()` / `getCoverEntryForKey()`.
- `src/scripts/syncCoverGallery.ts` — downloads and normalizes manifest images into local WebP.
- `src/lib/media/cover-gallery.test.ts` — validation and deterministic-selection tests.

## Supported sources and licenses

Allowed:

1. **Unsplash License** — https://unsplash.com/license
2. **Pexels License** — https://www.pexels.com/license/
3. **Wikimedia Commons CC0 1.0** — https://creativecommons.org/publicdomain/zero/1.0/

Do not add:

- Creative Commons BY-NC, BY-ND, or any NonCommercial / NoDerivatives license.
- Images with unclear license, missing source page, unknown author, or unverifiable download origin.
- Images found only through Pinterest, social reposts, generic image search, or scraped CDN links without a verifiable source page.
- Anime, manga, cartoon, character art, game art, mascot illustrations, or AI-character artwork.
- Photos with recognizable people, trademarks, logos, artwork, or other third-party rights concerns unless the needed rights have been separately cleared.

Prefer landscape and editorial photography: mountains, coastlines, forests, deserts, skies, rivers, architecture, city scenes, natural details, travel, weather, materials, and documentary textures.

### Unsplash API note

This repository's sync workflow is for images individually selected and downloaded from their original public photo pages. It does not call the Unsplash API. If an Unsplash API integration is ever added, it must comply with Unsplash's API-specific hotlinking, download-endpoint, and attribution guidelines:
https://help.unsplash.com/en/articles/2511245-unsplash-api-guidelines

## Manifest format

A manifest record looks like this:

```json
{
  "id": "misty-alpine-lake",
  "fileName": "misty-alpine-lake",
  "title": "Misty alpine lake",
  "alt": "A still alpine lake beneath a distant mountain ridge in soft morning light",
  "tags": ["mountain", "lake", "mist", "travel"],
  "photographer": "Photographer name",
  "provider": "pexels",
  "sourceUrl": "https://www.pexels.com/photo/individual-photo-page/",
  "downloadUrl": "https://images.pexels.com/photos/0000000/pexels-photo-0000000.jpeg",
  "license": "pexels",
  "licenseUrl": "https://www.pexels.com/license/",
  "verifiedAt": "2026-11-28"
}
```

The manifest accepts only known provider / license pairs and approved HTTPS source and download hosts. The asset filename is generated as `/img/gallery/<fileName>.webp`.

For Unsplash records, keep the exact photo page URL and photographer. For Wikimedia records, the source must be an individual Commons `File:` page and the license must be explicitly CC0 1.0.

## Import and optimization

After adding reviewed records to `src/lib/media/cover-gallery.json`:

```bash
pnpm gallery:sync
pnpm generate:lqips
pnpm test:gallery
pnpm build
```

The sync script:

- Requires a valid provider, source page, direct image URL, photographer, exact license, tags, and review date.
- Uses HTTPS and approved download hosts only.
- Rejects redirects to unapproved hosts.
- Accepts common raster photo formats only.
- Rejects downloads larger than 18 MB and images smaller than 1200 × 650.
- Resizes to a maximum 2200 × 1400 and encodes WebP at quality 84.
- Writes the optimized image locally; the site never requests the external image URL at runtime.

The script does not prove that a record's license claim is correct. A human must inspect the original photo page and verify it before adding the record.

## Selection behavior

The unified runtime selector is described in [the Cover Gallery Architecture chapter](../overview/13-cover-gallery.md). Components must not implement their own hash, random selection, manifest parsing, or remote image URL construction.

- Article covers are selected from the verified local gallery by a stable hash of the article slug. The same article keeps the same cover across builds and language routes.
- Home-page featured cards, article cards, compact rows, the main hero, and series covers use the same selection API; list order no longer randomizes an article's cover.
- Legacy article `cover` metadata and optional series cover settings are not used by rendered cover surfaces. Add photographs to this manifest instead.
- If a photo's local WebP is missing, it is excluded from selection. If no verified local photo is available, the site uses the neutral topographic SVG fallback, never old anime / illustration assets.

## Curated photographs

| Curated label | Photographer | Original photo page |
|---|---|---|
| Misty alpine ridge | Chris Herath | https://unsplash.com/photos/landscape-photography-of-mountain-uTEl14s8t9Q |
| Winter alpine light | Paul Pastourmatzis | https://unsplash.com/photos/landscape-photography-of-mountains-UWebmzDCWjI |
| Glacier night sky | Caleb White | https://unsplash.com/photos/landscape-photography-of-mountain-PLfzwAmflos |
| Forested coastal river | Diwei Zhu | https://unsplash.com/photos/river-mouth-meeting-ocean-waves-along-a-forested-coastline-alonvKRtKpk |
| Deep blue forest lake | Jordan Moore | https://unsplash.com/photos/forest-meets-rocky-shoreline-along-a-deep-blue-lake-bHSnqcJrBO4 |
| Yosemite cloud reflection | Katie Mukhina | https://unsplash.com/photos/dramatic-sunset-over-a-rocky-mountain-landscape-XwTdNWEzoR8 |
| Clouded open landscape | Adriel Kloppenburg | https://unsplash.com/photos/landscape-photography-of-mountain-and-lake-EKIyHUrUHWU |

Unsplash's standard license permits free personal and commercial use without mandatory attribution; displaying photographer credit is encouraged. Keep photographer and source information in the manifest regardless; it is the provenance record for future maintenance. Always re-check the individual photo page and the license before adding or replacing an image.

Never remove the manifest source and license details after optimizing a photo.
