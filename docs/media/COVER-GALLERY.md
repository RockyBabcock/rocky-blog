# Rocky Blog — Cover Gallery & Image Licensing

## Purpose

The cover gallery is a local, curated media library for article covers, category images, series covers, and the site hero.

It replaces the old numbered anime / illustration cover set. All old files under `public/img/cover/` and the former anime-style header / weekly cover files have been removed from the site source.

The gallery is local-first: production pages render local assets and do not hotlink image CDNs at runtime.

## Current state

The gallery structure, manifest validation, local discovery, fallback behavior, and import script are in place.

The manifest now contains eight individually reviewed Pexels photo records covering mountain lakes, misty forest, desert dunes, coastlines, modern architecture, and natural stone texture. Their individual Pexels pages currently identify the assets as Free under the Pexels License.

**Asset sync status:** the metadata and import pipeline are committed, but the optimized local WebP binaries still need to be downloaded and checked in. The current execution environment could inspect the source pages but could not reach the Pexels image CDN. Until `pnpm gallery:sync` succeeds, the runtime correctly ignores those manifest entries because their local files are missing and continues to use the original topographic SVG fallback. No remote image is hotlinked in production.

The SVG fallback at `public/img/gallery/_placeholder.svg` is an original abstract topographic surface, **not a photograph** and not represented as licensed stock imagery.

## Folder and files

- `public/img/gallery/` — checked-in optimized WebP files.
- `public/img/gallery/_placeholder.svg` — neutral fallback when no verified photo is available.
- `src/lib/media/cover-gallery.json` — source metadata and license manifest.
- `src/lib/media/cover-gallery-core.ts` — pure provenance validation, filtering, and deterministic selection.
- `src/lib/media/cover-gallery.ts` — runtime gallery discovery and cover selection.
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
pnpm gallery:verify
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

- An article's explicit `cover` frontmatter remains supported. This is useful for one-off, rights-cleared images.
- When frontmatter has no cover, the article slug deterministically selects a photo from the checked-in gallery. Article tags are matched against photo tags first; deterministic selection is then applied among equally relevant images.
- Category and series covers select from the same local gallery unless explicitly configured.
- If the verified photo gallery is empty, the site uses the neutral topographic SVG fallback. It does not fall back to the removed anime assets.
- The site hero uses a stable gallery key, so its image remains consistent across page builds.

## Curated starter set

The manifest currently records these Pexels photographs. Every source page was checked on 2026-11-28 and displayed the Pexels “Free” license marker:

| Subject | Photographer | Source page |
| --- | --- | --- |
| Mountain lake and conifers | SlimMars 13 | https://www.pexels.com/photo/landscape-with-mountain-lake-and-conifer-trees-12705260/ |
| High-altitude lake and mountains | Miguel González | https://www.pexels.com/photo/lake-and-majestic-mountains-landscape-15890092/ |
| Misty forest | Johannes Plenio | https://www.pexels.com/photo/forest-surrounded-by-fog-1776273/ |
| Desert dunes | 光曦 刘 | https://www.pexels.com/photo/sand-dunes-in-desert-landscape-16908874/ |
| Coastal cliffs and beach | Mo Eid | https://www.pexels.com/photo/aerial-view-of-cliffs-and-beach-on-the-ocean-coast-18166239/ |
| Concrete modern architecture | Nenyasha Manzvera | https://www.pexels.com/photo/concrete-modern-architecture-11312129/ |
| Natural stone texture | Timothy Huliselan | https://www.pexels.com/photo/textured-stone-surface-with-natural-patterns-20536223/ |
| Aerial coastline | Erik Mclean | https://www.pexels.com/photo/aerial-photography-of-coastline-9201905/ |

Pexels states that its photos may be used free for personal and commercial projects without attribution, while credit is appreciated. Its license prohibits selling unaltered copies and redistributing images as a competing stock-photo or wallpaper service. Rocky Blog uses the files as editorial page imagery, not as a downloadable stock-photo catalogue. Avoid assets containing recognizable people, protected trademarks, logos, or third-party artwork unless separately cleared.

## Image credit and record keeping

The site displays a compact photographer/source credit on gallery-backed hero and series covers, with the credit linking to the original photo page. Credits are also shown on article-card image treatments. The manifest remains the authoritative provenance record even when visible credit is not required by the license. Keep photographer, source page, download URL, provider, exact license URL, and verification date after optimization.

Never remove the manifest source and license details after optimizing a photo. Do not mark the gallery as populated until every manifest record has a matching checked-in local file and `pnpm gallery:verify` passes. A failed verification caused by missing WebP files is an explicit asset-sync blocker, not a reason to bypass or weaken the verifier.
