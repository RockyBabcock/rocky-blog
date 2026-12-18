# Rocky Blog — Cover Gallery & Image Licensing

## Purpose

The cover gallery is a local, curated media library for article covers, category images, series covers, and the site hero.

It replaces the old numbered anime / illustration cover set. All old files under `public/img/cover/` and the former anime-style header / weekly cover files have been removed from the site source.

The gallery is local-first: production pages render local assets and do not hotlink image CDNs at runtime.

## Current state

The manifest contains **26 verified photographs**: 7 records under the **Unsplash License** and 19 records under **Wikimedia Commons CC0 1.0**, spanning mountains, alpine wilderness, woodlands, coastlines, rivers/waterfalls/gorges, minimalist architecture, desert dunes, skies/weather, and documentary travel.

All 26 optimized local WebP binaries are synced under `public/img/gallery/` (`pnpm gallery:sync`) alongside `src/assets/lqips.json` (`pnpm generate:lqips`), and each photograph was visually inspected via a contact sheet for photographic quality, landscape orientation, and absence of watermarks, logos, anime aesthetics, or recognizable people. `public/img/gallery/_placeholder.svg` remains as the neutral topographic fallback if local binaries are absent.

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

- Article covers are selected from the verified local gallery by a deterministic 32-bit hash (FNV-1a with Murmur3 avalanche finalizer) of the article slug. The same article keeps the same cover across builds and language routes while avoiding small-set homepage collisions.
- Home-page featured cards, article cards, compact-row shelf metadata, the main hero (`homepage`), utility heroes (`coverTitle`), and series covers use the same selection API; list order never randomizes an article's cover.
- Legacy article `cover` metadata and optional series cover settings are not used by rendered cover surfaces. Add photographs to this manifest instead.
- If a photo's local WebP is missing, it is excluded from selection. If no verified local photo is available, the site uses the neutral topographic SVG fallback, never old anime / illustration assets.

## Curated photographs

| Curated label | Photographer | License | Original photo page |
|---|---|---|---|
| Misty alpine ridge | Chris Herath | Unsplash | https://unsplash.com/photos/landscape-photography-of-mountain-uTEl14s8t9Q |
| Winter alpine light | Paul Pastourmatzis | Unsplash | https://unsplash.com/photos/landscape-photography-of-mountains-UWebmzDCWjI |
| Glacier under the Milky Way | Caleb White | Unsplash | https://unsplash.com/photos/landscape-photography-of-mountain-PLfzwAmflos |
| Forested coastal river | Diwei Zhu | Unsplash | https://unsplash.com/photos/river-mouth-meeting-ocean-waves-along-a-forested-coastline-alonvKRtKpk |
| Deep blue forest lake | Jordan Moore | Unsplash | https://unsplash.com/photos/forest-meets-rocky-shoreline-along-a-deep-blue-lake-bHSnqcJrBO4 |
| Cloud reflection at Yosemite | Katie Mukhina | Unsplash | https://unsplash.com/photos/dramatic-sunset-over-a-rocky-mountain-landscape-XwTdNWEzoR8 |
| Clouded open landscape | Adriel Kloppenburg | Unsplash | https://unsplash.com/photos/landscape-photography-of-mountain-and-lake-EKIyHUrUHWU |
| Aurora over Lofoten fjord | Johannes Groll | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Lofoten,_Norway_(Unsplash).jpg |
| Unspoilt alpine wilderness | David Marcu | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Alone_in_the_unspoilt_wilderness_(Unsplash).jpg |
| Misty woodland canopy | Artem Kavalerov | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Misty_Forest_(227339925).jpeg |
| Autumn forest after rain | Martin Vorel | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Autumn_Forest_Wet_Bark.jpg |
| Cliff view of an ocean bay | Caleb Jones | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Cliff_view_of_an_ocean_bay_(Unsplash).jpg |
| Cliffs along the ocean bay | Emilce Giardino | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Cliffs_by_the_ocean_bay_(Unsplash).jpg |
| Chania lighthouse at dusk | Jebulon | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Lighthouse_Chania_evening_sun.jpg |
| Peaceful woodland waterfall | Jeffrey Workman | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Peaceful_waterfall_(Unsplash).jpg |
| Taroko marble gorge | Balon Greyjoy | CC0 1.0 | https://commons.wikimedia.org/wiki/File:20190417_Taroko_Gorge-13.jpg |
| Concrete architectural geometry | Lance Anderson | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Concrete_architecture_(Unsplash).jpg |
| Modern facade in Geneva | Samuel Zeller | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Facade_in_Geneva_(Unsplash).jpg |
| Dark glass architectural facade | Mike Wilson | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Dark_glass_facade_(Unsplash).jpg |
| Coastal modernist pavilion | ColonelLight | CC0 1.0 | https://commons.wikimedia.org/wiki/File:PearlBeachHouse_WilkinsonAward2021.jpg |
| Great Sand Dunes ridges | Lionello DelPiccolo | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Great_Sand_Dunes_National_Park_and_Preserve,_United_States_(Unsplash).jpg |
| Sea of desert dunes | Chiara Ferroni | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Sea_of_dunes_(Unsplash).jpg |
| Matterhorn sunset clouds | Sam Ferrara | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Matterhorn_sunset_2016_(Unsplash).jpg |
| Mountain road in Iceland | Jonatan Pie | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Mountain_Road_in_Iceland.jpg |
| Fog over a bridge | Liane Metzler | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Fog_over_a_bridge_(Unsplash).jpg |
| Still water wooden pier | Christian Holzinger | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Wooden_pier_(Unsplash).jpg |

Keep photographer and source information in the manifest regardless of whether attribution is legally required; it is the provenance record for future maintenance. Always re-check the individual photo page and license before adding or replacing an image.

Never remove the manifest source and license details after optimizing a photo.
