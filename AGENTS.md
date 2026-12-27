# AGENTS.md — Rocky Blog Agent Instructions

Repository-level instructions for AI coding agents. Read this file, [docs/PRODUCT-SCOPE.md](./docs/PRODUCT-SCOPE.md), and [docs/PROJECT-STATUS.md](./docs/PROJECT-STATUS.md) before changing code, content, configuration, or documentation.

For Round 02, read the [execution plan](./docs/ROUND-02.md) before any implementation. It is the only queue for this round. On “continue”, resume the in-progress item or take the next listed ID unless the maintainer redirects the work. Follow the [handoff steps](./docs/ROUND-02.md#run).

## 1. Product identity and truth

This repository is **Rocky Blog**, a static personal blog built with Astro 7, React 19, TypeScript, and Tailwind CSS 4.

When facts conflict, use this order:
1. The maintainer's latest explicit decision in the active task.
2. Current source code and configuration for implementation facts.
3. `docs/PRODUCT-SCOPE.md` for product intent.
4. Other documentation and historical reports.

Do not treat an old tutorial, screenshot, changelog entry, or performance report as proof that a feature still exists.

## 2. Preserve these capabilities

- Existing homepage modules and editorial hierarchy. Improve composition without deleting or reducing established content modules.
- Articles, categories, tags, archives, pagination, weekly / series pages, About, and existing navigation.
- Pagefind static search, command palette, recent / continue reading, local reading history, local saved-article Reading Shelf, collection filters, and series reading progress.
- Light / dark themes, built-in reader font presets, typography controls, reading progress, focus mode, and table of contents.
- GFM, Shiki, KaTeX, Mermaid, Infographic, Shoka-style Markdown extensions, encrypted content, image lightbox / zoom, responsive images, and LQIP.
- Existing page transitions, scroll reveals, interaction feedback, and reduced-motion support. Do not add continuous decorative particle effects or use seasonal animation as the site's visual identity.
- Chinese, English, Japanese, and French UI / routing support.
- canonical, Open Graph, hreflang, sitemap, robots, and Pagefind.

## 3. Confirmed removals and pending decisions

### Confirmed removals — do not reintroduce

- Friends / friend links.
- Writing Room, browser-based editor, CMS / admin dashboard, article-management console, and Blog Writer coding-agent Skill (MuseAI is the sole authoring agent).
- Site-wide music player and playlists.
- Bangumi tracker.
- Moments.
- Comments.
- Umami or other analytics / visitor-behavior tracking.
- AI article summaries.
- Embedding / vector-index semantic-similarity recommendations.
- Raw Markdown source copy / download actions, public `.md` source routes, and local editor deep links (VS Code / Cursor / Zed). These are authoring conveniences, not reader features.

RSS is also fully removed from the product and current codebase, including feed routes, locale mirrors, XSL/helper files, styles, package dependency, configuration hooks, and autodiscovery metadata. Do not reintroduce RSS UI, routes, dependencies, or subscription configuration. Preserve canonical, Open Graph, hreflang, sitemap, robots, and Pagefind.

### Pending decisions — do not implement or delete on your own

See [docs/PROJECT-STATUS.md](./docs/PROJECT-STATUS.md) and [docs/PRODUCT-SCOPE.md](./docs/PRODUCT-SCOPE.md) for the decision matrix. In particular:

- Weekly / series pages exist today. Keep current routes, homepage modules, and progress behavior; future direction is pending. Do not remove them.
- KaTeX, Mermaid, Infographic, and full / partial AES-256-GCM static encryption exist today. Preserve current behavior; removal, replacement, or major expansion requires a maintainer decision.
- Announcements, Quiz / interactive exercises, native media embeds, custom audio / video players, LRC, Koharu CLI, Docker, seasonal / Christmas effects, random recommendations, Tweet / X, CodePen, external OG preview cards, Colophon, and local font-file picker are not approved as new work. Do not implement these unless the maintainer explicitly approves a defined scope.
- The project has no user accounts, cloud database, cloud bookshelf, or server-side reading-history sync.

**Important:** “not currently implemented”, “pending decision”, and “confirmed removed” are different states. Never describe a pending item as a maintainer-confirmed deletion. Never remove an existing capability just because its future priority is pending.

## 4. Visual direction

Use **Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**.

- Broaden visual research beyond blog themes to premium product interfaces, independent creative portfolios, experimental editorial websites, and open-source UI systems.
- Use authentic, rights-cleared landscape / architecture / nature photography as a major visual asset. Keep all cover assets local; retain photographer, source page, provider, license, and verification date.
- Use typography, asymmetric composition, tactile surfaces, material textures, editorial indexes, image sequencing, fine rules, crop marks, micro-labels, and purposeful interaction states to create richness.
- Build from warm limestone, paper, sand, graphite, ink, moss, forest, ocean, slate, weathered copper, and restrained accents. Reuse theme tokens; do not create disconnected palettes per component.
- Avoid anime, manga, 2D character illustration, chibi, kawaii, cartoon mascots, and anime-pastel landscape art entirely. Do not add sakura-petal animation, Sakura-first hero decoration, or seasonal particle loops.
- Avoid generic SaaS dashboard composition, repeated card grids, gratuitous glassmorphism, random neon, giant gradients, continuous particle fields, and motion without purpose.
- Do not solve sparse layouts by removing modules, hiding content, reducing useful information, or indiscriminately shrinking typography.
- Improve visual composition even when this means rethinking current layout or component grouping; preserve every approved module and interaction.
- Read `docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md` for cross-industry visual references and `docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md` for blog / publication reading patterns.
- For cover imagery, read `docs/media/COVER-GALLERY.md`; never introduce unverified, unlicensed, anime, or runtime-hotlinked assets.
- For every frontend task, read `docs/FRONTEND-DESIGN-PROMPT.md` and follow its audit → plan → implement → verify → report workflow. For changes to covers, photography, or image loading, also read `docs/overview/13-cover-gallery.md`.
- Check desktop / mobile, light / dark, keyboard focus, touch, and reduced-motion before calling visual work complete.

## 5. Locale contract

Supported locales are exactly:
- `zh` — Chinese, default, no URL prefix.
- `en` — English, `/en/`.
- `ja` — Japanese, `/ja/`.
- `fr` — French, `/fr/`.

Do not add Korean. UI copy changes should update all four dictionaries where applicable. Article translations are content files and may be incomplete; do not label fallback content as translated.

## MuseAI content workflow

MuseAI is the maintainer-designated and sole article authoring / translation agent. It operates outside this website repository; it is not a site runtime dependency or a CMS.

- For content schema, article paths, locale mirrors, supported Markdown syntax, editorial rules, upload checks, and prompts, read [`docs/muse/README.md`](./docs/muse/README.md) and its linked specifications.
- The canonical authoring output is complete Markdown / MDX files plus any real media assets. The site validates and renders those files; it does not author, edit, or manage them through a browser UI.
- Do not reintroduce the deleted Blog Writer Skill, local editor launch links, raw Markdown copy / download UI, `.md` source routes, or CMS-like authoring utilities.
- Coding agents may validate or repair content only when the maintainer explicitly asks. Keep code changes to the content schema / renderer separate from content authoring; never invent frontmatter fields or categories to accommodate a generated article.
- If content conventions change, update `docs/muse/`, `src/content.config.ts` / configuration as necessary, and the related architecture documentation together.

## 6. Architecture

- Astro owns file-based routing, static generation, layouts, and content rendering.
- React is for interactive islands. Avoid hydrating static content without a user-visible need.
- Markdown / MDX content lives in `src/content/blog/` and is validated by `src/content.config.ts`.
- Site configuration is declared in `config/site.yaml` and normalized through `src/lib/config/`.
- UI locale dictionaries and helpers live in `src/i18n/`.
- Shared state and browser persistence live in `src/store/` and supporting libraries.
- Styles and tokens live under `src/styles/` and component styles.
- Keep dependency flow acyclic and data transformations testable.

Before creating an abstraction, search for an existing equivalent. Search all import sites before renaming or deleting exports. Do not casually change public article slugs.

### Cover gallery and media boundary

- All default covers must use the single local gallery in `src/lib/media/`; read [`docs/overview/13-cover-gallery.md`](./docs/overview/13-cover-gallery.md) and [`docs/media/COVER-GALLERY.md`](./docs/media/COVER-GALLERY.md) before changing image or cover behavior.
- Keep responsibilities separated: `cover-gallery.json` stores provenance, `cover-gallery-core.ts` owns pure validation / stable selection, `cover-gallery.ts` discovers local files and exposes selection APIs, and `syncCoverGallery.ts` imports optimized binaries.
- Components must call `getCoverSelectionForKey()` when both the local file path and attribution are needed, or `getCoverForKey()` when only the path is needed. Photographer plates must link to the original `sourceUrl` so provenance is inspectable. Never duplicate hashing, shuffle cover arrays, or construct remote image URLs in components.
- Every selection key must be stable across builds and locales (article slug, category slug, series slug, or a documented site key). A manifest entry is unavailable until its local image file is committed.
- No frontmatter or YAML cover override may bypass the curated gallery. The legacy `cover` field may remain in the content schema for import compatibility, but rendered cover surfaces must ignore it. Do not hotlink Unsplash / Pexels / Wikimedia image CDNs at runtime.

### Client navigation lifecycle

The site uses Astro client-side navigation. Event listeners, observers, and subscriptions must support route swaps and cleanup. Do not assume a full document reload or register duplicate global listeners after each navigation.

### State and encryption

Reading history, reader preferences, series progress, and saved articles in the Reading Shelf are local browser features, not cloud-synced data. Saved-article state uses the versioned localStorage key `rocky-blog:saved-articles:v1`; reading status is derived from the existing reading-history store.

AES-256-GCM is static / build-time encryption. Ciphertext and public derivation parameters are delivered with the page and can be attacked offline. Never describe it as server authentication, DRM, or private server storage.

## 7. Quality and accessibility

- Preserve semantic HTML, keyboard behavior, visible focus, accessible names, and appropriate ARIA.
- Test responsive behavior and touch interaction, not desktop alone.
- Respect `prefers-reduced-motion` and configured motion levels.
- Avoid layout shift; preserve image aspect ratios and loading behavior.
- Treat Markdown and external content as untrusted; maintain safe rendering boundaries.
- Do not add analytics, tracking, or unexpected network requests.

## 8. Commands

Node.js must be `>=22.20.0` and pnpm is `10.28.2`.

```bash
pnpm dev
pnpm check
pnpm lint
pnpm test
pnpm knip
pnpm build
pnpm preview
```

Use `pnpm lint` for a non-mutating check. `pnpm lint:fix` modifies files and should not be run casually across unrelated files. Browser scripts such as `pnpm test:motion:browser`, `pnpm test:diagram:browser`, and `pnpm test:search:browser` may require Playwright browsers.

Do not delete a file based on a single Knip warning without checking Astro imports, dynamic imports, content discovery, route generation, and runtime registration. In particular, `src/components/home/SeriesShowcaseProgress.tsx` is used by the Astro `SeriesShowcase` island and must not be removed solely because a static entry-point scan reports it.

## 9. Task execution and documentation protocol

1. For substantial work, state a short plan and acceptance criteria before editing. Inspect the current branch head and relevant source; do not treat remembered context or historical documentation as current implementation evidence.
2. Read the relevant architecture chapter before changing routing, content, state, themes, motion, Markdown, or SEO.
3. For frontend, homepage, layout, styling, or visual-design work, also read `docs/FRONTEND-DESIGN-PROMPT.md`; treat it as the required implementation and acceptance checklist.
4. Search for existing implementations and all import / registration / route entry points before adding, renaming, or deleting code.
5. Keep changes scoped. Do not perform broad formatting, dependency replacement, module removal, or unrelated refactors as a side effect of a focused task.
6. After a product decision changes, update `docs/PRODUCT-SCOPE.md` first and synchronize the relevant READMEs, user instructions, architecture docs, and Skills.
7. For Round 02, record the task ID, baseline, scope and acceptance checks in `docs/ROUND-02.md` before touching implementation. Update progress, evidence, blockers and the next item on each handoff. Mark a task done only after the applicable checks and release verification.
8. Update `docs/PROJECT-STATUS.md` only when a verified implementation, decision, blocker, or milestone changes. Do not invent progress, owners or ETAs.
9. Before reporting completion, state modified files, commands actually run, results, unverified areas, deployment evidence when applicable, and the resulting commit.
10. `CHANGELOG.md` currently contains inherited upstream `astro-koharu` history. It is not a current Rocky Blog feature list or project status source. Do not infer enabled features from its historical entries.

## 10. Git discipline

The default branch is `main`. Use a focused branch and PR for routine contributions unless the maintainer explicitly authorizes a direct commit to `main`. Before a direct update, inspect the latest branch head and use an expected-head guard. Never overwrite concurrent commits.
