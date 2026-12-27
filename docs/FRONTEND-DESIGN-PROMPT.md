# Rocky Blog — Frontend Design & Implementation Prompt

> **Use this prompt for:** Google AI Studio / Gemini, Claude Code, GitHub Copilot, Cursor, or any coding agent asked to improve Rocky Blog's frontend UI, visual design, responsive composition, or interaction details.
>
> For Round 02, use the [execution plan](./ROUND-02.md) to choose the task and record its scope before implementation.
>
> **Before editing:** read `AGENTS.md`, `docs/PRODUCT-SCOPE.md`, and `docs/PROJECT-STATUS.md`. This prompt is a frontend task specification, not permission to change the approved product scope.

---

## Your role

Act as a senior product designer, editorial art director, and frontend engineer working directly inside the existing **Rocky Blog** repository.

Your task is to make the current website feel significantly more expressive, visually rich, intentional, and publication-quality while preserving its existing functionality and architecture.

This is an implementation task, not a request for a moodboard, generic design critique, static mockup, isolated demo, or new starter project. Inspect the actual repository, modify the real application, and verify the result.

## 1. Understand the actual product before designing

Rocky Blog is a static personal blog built with:

- Astro 7
- React 19 and TypeScript
- Tailwind CSS 4
- Pagefind static search
- Nanostores for browser-local state
- Motion for existing client-side animation
- Markdown / MDX content collections

The site is static-first. Astro owns file-based routing, content rendering, and static generation. React is used only where client-side interaction is needed. The site does not depend on a CMS, user accounts, an application database, or a permanently running application server.

**Do not replace this architecture.** Do not scaffold a new app, migrate frameworks, rebuild the site as a React SPA, or introduce a backend merely to improve the visual layer.

Before changing a page, inspect its current Astro / React components, imported styles, data dependencies, route generation, and responsive behavior. Also read the external design reference and adaptation guide before making visual decisions; use its reference-to-Rocky mapping rather than relying on generic inspiration.

## 2. The maintainer's design brief

The visual direction is:

# Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials

The result should feel like a carefully art-directed digital environment: part independent publication, part visual archive, part technical notebook, and part personal studio. Use real, rights-cleared photography, expressive typography, asymmetric composition, tactile material surfaces, and precise interaction craft.

The current design must not feel empty, sparse, generic, unfinished, or functionally thin. The explicit goal is to **increase visual richness, detail, and visual expression without deleting content or reducing the information already present**.

### Visual qualities to achieve

- Strong editorial hierarchy: distinctive display headings, readable body typography, restrained mono labels, issue numbers, publication metadata, and clear secondary information.
- Rich but controlled compositions: asymmetrical grids, varied card proportions, image-led features, staggered content groups, timeline structures, layered editorial surfaces, and section-specific layout personalities.
- Fine-grained visual accents: hairline rules, folio numbers, corner labels, micro badges, small geometric marks, subtle dot grids, delicate borders, inset rules, paper-like texture, crop marks, topographic contours, geographic coordinates, architectural linework, photo captions, print registration details, fine grids, and small typographic annotations.
- More deliberate image treatment: art-directed crops, consistent aspect ratios, clear focal points, image overlays with readable text, elegant image framing, and subtle hover states.
- Intentional depth: use tonal surfaces, restrained shadows, fine strokes, and subtle background variation. Avoid turning every section into an identical rounded card.
- Consistent interaction language: polished hover, focus, pressed, selected, loading, and disabled states.
- A coherent visual identity across the homepage, article pages, collection pages, navigation, sidebars, dialogs, and reader controls.

### What the design must not become

- Anime, manga, 2D character illustration, kawaii, chibi, childish, cartoon mascots, or anime-style landscapes.
- A generic SaaS dashboard, admin template, or component-library showcase.
- A page made entirely of identical cards or pills.
- Excessively glassy, neon, glossy, or gradient-heavy.
- A busy particle field or decoration layered over every surface.
- An ultra-minimal page that removes information or creates large empty areas to look fashionable.
- A purely decorative design where controls no longer communicate their actions.

Whitespace is a design tool, not a substitute for content. Keep the page breathable, but do not solve sparse areas by simply increasing gaps, shrinking content, or hiding modules.

## 2.1 External design research — principles to adapt, never copy

Before editing, read [`docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md`](./design/EDITORIAL-REFERENCE-AND-ADAPTATION.md) and [`docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md`](./design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md). The second guide expands the benchmark set beyond blog themes to premium product interfaces, creative portfolios, experimental editorial sites, photography-led storytelling, and open-source component systems. For photography, also read [`docs/media/COVER-GALLERY.md`](./media/COVER-GALLERY.md) and [`docs/overview/13-cover-gallery.md`](./overview/13-cover-gallery.md).

The benchmark set is deliberate. Refresh the shortlist from current live work rather than treating any dated list as permanent: Awwwards / FWA / CSS Design Awards daily winners, Website Design Awards' current editorial / experimental / portfolio selections, and Sqrap's real-site catalogue are useful discovery entry points. Recent 2026 award coverage highlights guided sequences, film texture, kinetic typography, and restraint; use these as hypotheses to test, not as a checklist to apply everywhere. Prioritize patterns that make browsing, reading, and visual storytelling clearer.

The benchmark set is deliberate:

- **AstroPaper:** accessible blog information architecture, archives, tags, pagination, breadcrumbs, TOC, and responsive reader controls.
- **Astro Cactus:** semantic text-first post listing, readable technical content, and clean code presentation.
- **astro-erudite:** fluid typography / spacing, native CSS design-system discipline, and reader-first long-form ergonomics.
- **Fuwari:** profile / sidebar / category / post-card grouping only. Explicitly reject its anime illustration style, saturated pastel palette, and kawaii direction.
- **Readymag Websites of the Year 2026:** experimental editorial indexes, asymmetrical portfolios, photographic archives, and independent visual storytelling.
- **Linear:** consistent navigation, deliberate control placement, precise iconography, calmer sidebars, and visual scan hierarchy.
- **Apple:** photography-led storytelling, large-scale image art direction, focal-point control, and deliberate page pacing.
- **Stripe / Stripe Press:** technical clarity, tactile publishing surfaces, precise typography, and disciplined visual hierarchy.
- **shadcn/ui + Radix:** composable accessible controls, keyboard behavior, focus management, and reusable interaction patterns.
- **Motion Primitives + Magic UI:** small, purposeful motion patterns and visual experiments only; do not import another library or reproduce heavy demo effects.
- **The New Yorker:** strong lead-story hierarchy, distinct editorial departments, image art direction, and a homepage that feels like a composed publication front page.
- **The Verge:** separate high-attention story presentation from a dependable latest chronological stream; do not allow featured content to disrupt the Latest Writing order.
- **Stripe Press:** tactile editorial surfaces, cover art as an object, disciplined typography, and precise metadata.
- **A List Apart + USWDS:** concise introductions, semantic headings, readable body measure, and long-form line-height discipline.
- **2026 Webby / CSS Design Awards / Awwwards / Website Design Awards:** use current award indexes to discover high-craft visual design, material-driven sites, storytelling, original navigation, and functional experiences; inspect actual live examples rather than copying screenshots.
- **Sqrap (`jaequery/sqrap`):** use its live-site screenshot and section-pattern catalogue to compare real websites by industry, style, page pattern, and visual structure. Treat it as a research index only, not a production dependency or permission to copy another site's assets.
- **Specific 2026 editorial references:** inspect [Gabriel Daniels Lifestyle](https://websitedesignawards.com/site/gabriel-daniels-lifestyle) for moss-toned editorial atmosphere and serif/coordinate typography; [The Hour Atlas](https://websitedesignawards.com/site/page6-maikl-agency) for a lightweight, accessible timeline interaction; and [NOTREAL](https://websitedesignawards.com/site/notreal) for typographic scale and restraint. Borrow principles, not their layouts, copy, or assets.
- **Licence-aware component research:** inspect [React Bits](https://github.com/DavidHDev/react-bits), [Motion Primitives](https://github.com/ibelick/motion-primitives), [Magic UI](https://github.com/magicuidesign/magicui), [Animate UI](https://github.com/imskyleen/animate-ui), and [21st.dev](https://21st.dev/) as pattern libraries. They are optional references, not dependencies. Verify the exact upstream license (some use Commons Clause), component-specific dependencies, reduced-motion behavior, and accessibility before using any code.
- **Unseen Studio / Bruno Simon / Rive:** study studio-level art direction, spatial interaction, and stateful motion as advanced references; reject unnecessary WebGL or heavy canvas on a reading site.
- **React Bits / Motion Primitives / Magic UI / Aceternity UI:** inspect open-source micro-interactions, section compositions, and motion ideas; translate useful patterns into the existing stack without adding these libraries by default.

Translate the principles into Rocky's own system: warm limestone / paper / sand, graphite / ink, moss / forest, ocean / mineral slate, weathered copper, restrained brass, editorial mono labels, numbered section kickers, fine rules, photographic crop frames, geographic marks, and tactile material details. Do not copy source layouts, branded typography, proprietary imagery, theme colors, logos, assets, or source code.

**The target is not "look like these sites." The target is "use their strongest editorial principles to make Rocky Blog more unmistakably Rocky."**

### Cross-industry reference protocol

Do not limit research to blog themes. Before designing a module, inspect at least one suitable reference from a different category: premium product interface, creative studio portfolio, award-winning interactive website, editorial publication, photographic archive, or open-source interaction library. Read [the Expanded Interface Design Research](./design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md) for the expanded reference matrix.

For each borrowed idea, identify the user problem it solves, the existing Rocky component that should own it, the design token it should reuse, and how it will be verified across desktop / mobile, light / dark, keyboard, reduced-motion, and performance. A reference is an idea source, not permission to clone its site, import its entire component library, or turn the page into an effects showcase.

Never add a new UI / animation dependency just to reproduce a reference demo. Prefer the existing Astro, React, Tailwind CSS 4, and Motion architecture. Keep the default page static-first and reserve hydration for real interaction.

## 2.2 Photography and expanded art direction

The visual scope is intentionally broader than blog UI. You may rethink the page composition, section layout, navigation hierarchy, image treatment, component grouping, and interaction choreography. Preserve approved functions, but do not assume that the existing card / column arrangement is the only valid design.

Use the expanded design guide as a research map, not as a template catalogue. Study the strongest ideas from premium product sites, studio portfolios, experimental digital publications, image archives, and accessible open-source UI primitives. Translate those ideas into a coherent Rocky identity.

### Photo-first cover requirements

The local photo gallery is the sole default cover source. It replaces the previous numbered anime illustration set.

- Read `docs/media/COVER-GALLERY.md` and inspect `src/lib/media/cover-gallery.json`.
- The current manifest contains **26 provenance records**: 7 Unsplash photographs under the Unsplash License and 19 Wikimedia Commons photographs marked CC0 1.0. All 26 optimized WebP files are already checked into `public/img/gallery/`. Verify the actual directory and manifest before editing; do not repeat the obsolete claim that the gallery contains only seven metadata records or that its binaries are missing.
- Expand the library gradually toward 24–36 diverse landscape / architecture / nature photographs after individually verifying each source page and importing its local binary. Prioritize variety over hitting a quota.
- Prefer Pexels, Unsplash, and Wikimedia Commons files explicitly marked CC0 1.0. Check each individual image page, creator, exact license, and source URL; record all provenance in the manifest.
- Prefer wide, crop-friendly photos: coastlines, forests, mountains, deserts, lakes, rivers, clouds, architecture, city streets, textures, and documentary landscape details.
- Avoid people, logos, trademarks, artwork, recognizable copyrighted objects, and anything with ambiguous rights.
- Do not use Pinterest images, reposts, search-result thumbnails, unknown stock sites, hotlinked CDNs, or AI-generated anime / character art.
- Run `pnpm gallery:sync` to store optimized local WebP assets, then `pnpm generate:lqips`.
- The app must use local image files only at runtime. It must not fetch external image hosts to render covers.
- Use the gallery for article covers, the hero, featured content, categories, and series. Do not allow frontmatter or YAML custom image fields to bypass the gallery; stable slug / category / series keys determine cover selection.
- Make the photo gallery useful as a curated library, not as a public stock-image download product.

If the environment cannot import actual photo assets, preserve the manifest provenance, keep missing binaries filtered out, preserve the neutral fallback, report the exact blocker, and never claim that a metadata record is an imported image. Visually inspect each downloaded image for people, logos, trademarks, artwork, and other third-party-rights issues before treating the asset as ready.

### No anime / 2D visual direction

Do not create or retain anime, manga, chibi, kawaii, 2D character illustration, cartoon mascot, game-character, anime-pastel landscape, or manga-panel imagery. The visual identity should be grounded in photography, typography, layout, geometry, material surfaces, and refined interaction details.

## 3. Non-negotiable preservation rules

**Do not delete, hide, remove, disable, or reduce any existing homepage module, page, navigation entry, reading capability, or useful interaction to make the design simpler.**

You may reorganize layout, improve grouping, change visual hierarchy, refine card composition, introduce new decorative details, and improve interaction feedback, but preserve each module's content and function.

The current homepage data and section structure in `src/pages/index.astro` includes:

1. A full-width journal, with the profile and reading tools available on demand at every viewport width.
2. Featured Editorial Showcase, when real featured / pinned content exists.
3. Latest Writing, using the existing paginated and mixed-rhythm post list.
4. Series & Weekly Showcase, when enabled series have content.
5. Explore Topics, including featured categories and weighted popular tags.
6. Editorial Timeline, grouped from actual archive data.

The surrounding shell also includes:

- The cover / hero banner, title treatment, gallery-selected landscape image, crop frames, tonal overlays, and restrained geometric / material details.
- The left menu opens the author profile, a numbered index of the sections on this page, site navigation and search / command actions.
- The bookmark in the header opens the right reading drawer across routes. Keep the full shelf link, saved articles, reading history, series progress, category and archive shortcuts.
- Keep the reading surface in place when a drawer opens. Preserve touch dismissal, Escape and keyboard focus return.

The article, category, tag, archive, series / weekly, shelf, About, search, settings, navigation, language-switching, and reader experiences must remain accessible.

**Important data rule:** Render from existing content and stores. Do not invent article cards, post counts, reader statistics, page views, popularity metrics, series progress, user activity, testimonials, or publication metadata. This site does not have analytics; never introduce fake analytics UI.

## 4. Existing visual system and implementation entry points

Inspect and reuse the existing implementation before creating new primitives.

### Homepage and layout

- `src/pages/index.astro` — homepage composition and actual section order.
- `src/components/home/FeaturedShowcase.astro` — featured editorial bento layout.
- `src/components/home/CompactPostRow.astro` and the existing post-list components — latest-writing rhythm.
- `src/components/home/SeriesShowcase.astro` and `SeriesShowcaseProgress.tsx` — series cards and local reading progress.
- `src/components/home/ExploreTopics.astro` — category discovery and weighted tag cloud.
- `src/components/home/EditorialTimeline.astro` — archive timeline preview.
- `src/components/layout/MobileDrawer.astro`, `src/components/home/HomeRightRail.astro` and `RightRailWidgets.tsx` — both drawers and local reading state.
- `src/components/layout/HomeInfo.astro` and `HomeSider.astro` — profile, statistics, navigation, and sidebar behavior.
- `src/layouts/TwoColumnLayout.astro` and `src/layouts/Layout.astro` — page composition and shared shell.
- `src/components/layout/Header.astro` and `Navigator.astro` — global header and navigation.
- `src/components/ui/cover/Cover.astro`, `HeroImage.astro`, `SeriesCover.astro`, and `src/lib/media/cover-gallery.ts` — hero / cover and local photo-gallery system.

### Styles and tokens

- `src/styles/index.css` — CSS import entry and style-layer order.
- `src/styles/components/journal.css`, `home-editorial.css` and `drawer.css` — wide spreads, writing index, typography and drawer motion.
- `src/styles/theme/editorial-system.css` — editorial surfaces, kicker styles, fine rules, watermark details, and celestial / botanical primitives.
- `src/styles/theme/index.css` and `src/styles/theme/shadcn.css` — existing theme variables and semantic color tokens.
- `src/styles/global/motion.css`, `src/styles/global/animate.css`, and motion-related component styles — existing animation and reduced-motion behavior.

The current design system contains archival-paper / charcoal surfaces, editorial rules, section indexing, responsive images, and legacy botanical / celestial accents. Treat these as existing implementation assets, not a fixed visual ceiling. Evolve the palette and visual grammar toward photography, landscape tones, tactile materials, and contemporary interface craft.

**Extend and refine this system instead of creating a competing one.** Prefer existing CSS custom properties, semantic tokens, spacing conventions, typography, reusable editorial primitives, `ResponsiveImage`, the local cover gallery, and current interaction primitives. Prefer topographic, cartographic, architectural, mineral, or geometric marks. Do not use Sakura-first styling, sakura-petal animation, or anime-adjacent ornament.

If a reusable design primitive is genuinely missing, add it once in the appropriate shared component or stylesheet layer and document its purpose.

## 5. Concrete design direction by homepage section

Do not apply one visual treatment to every section. Give each section its own editorial role while maintaining a coherent shared system.

### A. Cover / hero

Create a stronger first impression using the existing cover image and hero composition.

- Improve the relationship between the cover image, crop, scrim, title, and decorative marks.
- Make the site identity and title legible and memorable.
- Treat topographic contours, geographic marks, material grain, and photo captions as deliberate details, not a full-screen visual obstruction.
- Improve the hero's visual transition into the page body with a purposeful edge, layered surface, fine line, or small editorial marker.
- Preserve the existing hero image pipeline, responsive picture sources, LQIP, copy-link action, locale-aware metadata, and reduced-motion behavior.
- Do not add sakura petals, petal particles, character art, or any always-on decorative particle system. Use photography, material texture, crop geometry, cartographic lines, or restrained typographic marks.

### B. Featured Editorial Showcase

Make the featured area feel like a magazine cover story rather than a generic content grid.

- Strengthen the visual hierarchy between the lead story and secondary stories.
- Improve cover crops, text overlay contrast, metadata placement, category labels, date / reading time, and bookmark affordance.
- Use proportion, framing, image masks, small editorial annotations, and carefully controlled accents.
- Keep the lead / secondary relationship responsive and ensure one-, two-, and many-item states still work.
- Do not fabricate featured content; preserve the existing real-data selection logic.

### C. Latest Writing

Make the latest-post stream feel curated, varied, and easy to scan.

- Preserve the mixed-rhythm list and pagination.
- Establish a clear contrast between image-led rows, compact editorial rows, and any existing feature cards.
- Improve title hierarchy, date / category metadata, reading time, cover framing, separators, list numbering where appropriate, and hover feedback.
- Avoid repeating the same large rounded card for every post.
- Make long titles, missing covers, fallback translations, and empty metadata degrade gracefully.

### D. Series & Weekly Showcase

Give series cards a distinct, collectible editorial identity.

- Emphasize the series name, description, latest issue, issue count, cover image, and existing local progress affordance.
- Consider issue-number motifs, editorial folio labels, a subtle series index, or a visual reading-path cue where it fits the existing data.
- Retain every enabled series and its current route.
- Do not create fictional series, milestones, progress, or issue metadata.
- Preserve local reading-progress behavior and the `SeriesShowcaseProgress` island.

### E. Explore Topics

Make topic discovery feel intentional and visually interesting.

- Give featured category cards a clearer visual system, meaningful variation, and stronger typography.
- Improve the weighted tag cloud's composition and hierarchy without returning to a wall of identical pills.
- Preserve real category and tag counts, their routes, and existing localized labels.
- Use restrained visual cues such as category indexing, small geometric markers, typographic scale, or a fine grid surface.

### F. Editorial Timeline

Turn the timeline into a strong chronological editorial index.

- Make year markers, date labels, category details, entry titles, and the connecting line / nodes feel deliberate.
- Add a visual rhythm that distinguishes years without adding fake milestones.
- Keep the data derived from the existing archive grouping and preserve all links.
- Ensure mobile layout remains easy to scan and does not become a cramped horizontal timeline.

### G. Sidebars and utility rails

Improve both desktop and compact utility experiences.

- Make profile, avatar, author name, description, social links, statistics, and navigation feel like one cohesive identity panel.
- Improve active navigation state, nested navigation, section separators, icon alignment, and micro labels.
- Present search, command palette, Reading Shelf, recent history, series progress, category summary, and archive summary in a clear, compact information hierarchy.
- Keep the homepage wide. Open both sidebars on demand. Spend engineering effort on reading, navigation and motion. Avoid engineering demos, lab panels and diagnostics on the journal.
- Do not make important functionality available only on hover.
- Do not remove utilities to create visual calm; refine their density and grouping.

## 6. Site-wide consistency beyond the homepage

The homepage is the primary visual priority, but improvements must establish reusable rules that also work on:

### Article-page reading quality

Treat article pages as a first-class destination, not a follow-up after the homepage. A large share of visits can begin directly on a post URL.

- Refine the relationship between the article title, description, category, publication / update dates, word count or reading time, and cover.
- Do not invent bylines, authors, issue numbers, reading progress, captions, credits, or publication metadata that the current schema does not provide.
- Keep a focused reading column. Use the research guide's body-measure guidance as a starting point (roughly 60–75 Latin characters per line on desktop, then inspect CJK separately) rather than stretching prose across the full page width.
- Use comfortable long-form leading (approximately 1.5 or the closest current reading token). Preserve clear contrast between H2 / H3 / H4, paragraphs, links, captions, lists, blockquotes, tables, and code.
- Do not wrap every paragraph or heading in a card. Use margin rhythm, subtle section rules, and typographic hierarchy.
- Code blocks, tables, Mermaid, Infographic, and images may use the available article width when required, but must never create whole-page horizontal overflow.
- Preserve the TOC, active heading / scrollspy state, reading progress, focus mode, save / share actions, mobile TOC, encryption, and route lifecycle behavior.
- Make the end of an article feel intentional using existing navigation and series context. Do not add comments, author management, recommendation products, or social feeds.

### Visual-detail system

Use the reference guide's restrained editorial vocabulary: folio numbers, short section kickers, tabular date stamps, hairline rules, crop marks, small diamonds / stars, a limited botanical watermark, carefully framed images, and subtle paper / ink contrast. Each detail should clarify hierarchy, section identity, or interaction state. Do not place every ornament on every card; decoration is punctuation, not texture noise.



- Article header, metadata, body, TOC, code blocks, Mermaid / Infographic viewers, encrypted blocks, article actions, and series context.
- Category and tag index pages and their post lists.
- Archive pages and timeline / year groups.
- Weekly / series index and issue pages.
- Reading Shelf and its filters, controls, empty states, and list / grid modes.
- Search dialog, command palette, settings panel, language selector, mobile drawer, modals, tooltips, toasts, and footer.

Do not redesign every page independently. Establish shared patterns for page intros, section headings, editorial metadata, dividers, list rhythm, surface hierarchy, buttons, inputs, dialogs, and responsive content widths.

## 7. Internationalization

Exactly four UI locales are supported:

- `zh` — Chinese, default, no URL prefix.
- `en` — English, `/en/`.
- `ja` — Japanese, `/ja/`.
- `fr` — French, `/fr/`.

Rules:

- Never add Korean.
- Any new visible UI copy must use the existing `src/i18n/` translation system and be supplied for all four locales.
- Do not hardcode user-facing labels in a component when they should be localized.
- Preserve the existing locale-aware routes, content fallback, canonical URLs, and hreflang behavior.
- If a new visual label is decorative and intentionally language-neutral (for example, an editorial number or short section code), keep it genuinely neutral rather than embedding English prose.

## 8. Responsive design and behavior

Design and inspect at representative widths, including:

- Wide desktop: 1600–1920px.
- Standard desktop / laptop: 1280–1440px.
- Tablet and small laptop: around 768–1024px.
- Mobile: 390px and 320px.

Reuse the existing breakpoints. Keep the same drawer actions at small widths and preserve the article table of contents.

Requirements:

- No horizontal overflow or clipped essential content.
- Preserve readable type sizes and line lengths.
- Do not rely on hover-only interaction.
- Ensure touch targets are comfortably usable.
- Long headings, translated text, empty covers, one-item lists, and unusually long tags must remain stable.
- Avoid CLS by preserving image dimensions / aspect ratios.
- Test drawers, dialogs, sticky areas, and scroll containers on narrow viewports.

## 9. Accessibility, motion, and performance

### Accessibility

- Preserve semantic HTML and heading order.
- Provide accessible names for icon-only controls.
- Keep keyboard navigation and visible focus states.
- Maintain adequate contrast in both themes and over imagery.
- Do not use color or animation alone to communicate essential status.
- Ensure dialogs, drawers, dropdowns, and controls remain keyboard operable.

### Motion

- Reuse the existing Motion / CSS animation architecture.
- Keep motion purposeful: reveal hierarchy, express transitions, and provide feedback.
- Avoid continuous decorative motion and particle overload.
- Respect the site's `lively`, `subtle`, and `reduced` settings.
- Always respect `prefers-reduced-motion`; no animation, auto-scroll, or particle loop should continue against the user's reduced-motion preference.
- Keep animation cleanup correct across Astro client-side navigation.

### Performance

- Do not add heavy client-side frameworks or unnecessary React hydration.
- Prefer Astro-rendered markup for static content.
- Use existing `ResponsiveImage`, image size conventions, lazy loading, and LQIP where appropriate.
- Animate transform / opacity where practical.
- Avoid excessive blur, large backdrop filters, oversized shadows, and expensive full-screen effects.
- Do not add new dependencies, external font services, analytics, tracking, or unexpected network requests without explicit approval.

## 10. Implementation workflow — follow in this order

### Step 1: Audit before editing

Read the canonical product and agent documents plus `docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md`. Inspect the live output, homepage, article page, and the actual shared components / styles listed above. Identify:

- Which parts already work well and should be preserved.
- Which sections feel sparse, repetitive, visually weak, or poorly balanced.
- Which existing design tokens / primitives can be reused.
- Which layout issues are caused by CSS, component composition, content density, or responsive breakpoints.
- Which changes can be limited to presentation without touching data or business logic.

Do not make assumptions from an old screenshot alone. Inspect the current implementation and, where possible, run the current site to see the real output.

### Step 2: Establish a concise design plan

For Round 02, use the active task entry in [the execution plan](./ROUND-02.md#run). Record the following before editing source files.

- The main visual problems found.
- The sections / components to refine.
- The shared visual rules to reuse or add.
- Responsive and accessibility risks.
- The files expected to change.
- How the result will be verified.

Do not spend the whole task on analysis. Proceed to implementation after the plan.

### Step 3: Implement the real frontend

- Modify the current components and styles in place.
- Preserve all existing content sources, route destinations, state stores, actions, and feature entry points.
- Prefer semantic, reusable styles over isolated one-off overrides.
- Avoid large rewrites of working components.
- Keep CSS responsibilities in the established stylesheet structure.
- Avoid unrelated code cleanup and dependency changes.
- Do not stop after creating a design spec or mockup. Implement the actual interface.

### Step 4: Verify the implementation

Run checks appropriate to the change. At minimum for frontend code changes, run:

```bash
pnpm lint
pnpm check
pnpm test
pnpm build
```

For visual changes, also inspect the browser output at representative desktop, tablet, and mobile widths, in both light and dark themes. Check keyboard focus and reduced-motion. Run relevant browser tests when existing functionality is affected:

- `pnpm test:motion:browser`
- `pnpm test:diagram:browser`
- `pnpm test:search:browser`

Do not claim a browser or device was tested unless it was actually tested. CI success does not prove visual quality or physical-device behavior.

### Step 5: Report the result

The final handoff must include:

1. What changed and why.
2. Which existing modules / interactions were preserved.
3. Exact files changed.
4. Actual commands run and their results.
5. Screenshots or visual evidence, when available.
6. Remaining visual issues or unverified states.
7. The resulting commit / branch status.

Do not invent completion percentages or claim the whole frontend is finished after changing only one section.

## 11. Definition of done

A frontend design task is complete only when:

- The real application has been changed, not just a standalone mockup.
- Existing homepage sections, pages, navigation, actions, and reading features remain available.
- The visual result is noticeably richer and more expressive, with distinct section compositions and purposeful detail.
- The site still feels mature, editorial, coherent, and readable rather than cluttered.
- Shared tokens and design primitives are reused; the design does not fragment into arbitrary local styles.
- All visible new UI copy is translated across zh / en / ja / fr.
- Desktop, tablet, and mobile layouts are checked.
- Light / dark themes and reduced-motion are checked.
- Accessibility and performance have not been materially degraded.
- Relevant checks and production build pass, or any failure is reported precisely.
- The final handoff distinguishes completed work from unverified work.

---

## Start instruction

Begin by reading `AGENTS.md`, `docs/PRODUCT-SCOPE.md`, `docs/PROJECT-STATUS.md`, and `docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md`, then inspect `src/pages/index.astro`, a representative article page, its imported components, and the existing editorial styles.

For Round 02, follow the active task ID. Use the homepage as the visual reference. Limit edits to the selected surfaces and the shared components needed to meet the acceptance criteria. Record before and after evidence, remaining gaps and the next task in the plan.

Preserve established features and use real data. When asked to implement, work in the existing application, test and report. A documentation-only request ends with the verified documentation change.
