# Rocky Blog Cover Gallery

This directory stores local, optimized landscape photographs used as article covers, featured imagery, category art, series covers, and the site hero.

## Rules

- Add photographs only after checking the individual source page and its exact license.
- Supported sources are Unsplash, Pexels, and Wikimedia Commons files explicitly marked CC0 1.0.
- Do not add an image based only on a search-engine result, an image CDN URL, a Pinterest pin, or an unattributed repost.
- Prefer landscapes, coastlines, mountains, forests, deserts, architecture, skies, textures, and natural details.
- Do not add anime, manga, cartoon, game-character, mascot, AI-character, or kawaii artwork.
- Avoid identifiable people, visible trademarks, logos, copyrighted artwork, and ambiguous rights.
- Store the original source page, photographer, download URL, provider, exact license URL, review date, alt text, and topic tags in `src/lib/media/cover-gallery.json`.
- Files are checked into this folder as WebP. The site never hotlinks a third-party image at runtime.

## Current starter set

Eight individually reviewed Pexels source records are listed in `src/lib/media/cover-gallery.json`. Topics include mountain lakes, foggy forest, desert, coast, architecture, and stone. The source pages currently show the Pexels Free license marker. The photo binaries have not yet been synced into this directory; run the workflow below from a network-enabled environment to create the local WebP assets.

## Workflow

1. Review the individual photograph page and its exact license; search results and CDN URLs are not sufficient evidence.
2. Add or update the manifest record with the source page, photographer, direct download URL, provider, license URL, tags, and review date.
3. Run `pnpm gallery:sync` to download, validate, resize, and encode local WebP files.
4. Run `pnpm generate:lqips`, `pnpm gallery:verify`, `pnpm test:gallery`, and `pnpm build`.
5. Keep the source-page and license metadata in the manifest even after the image has been optimized. Do not hotlink the CDN at runtime.

The SVG `_placeholder.svg` is an original neutral topographic placeholder, not a photograph and not a licensed stock image. It is used only when no verified local photographs are available.
