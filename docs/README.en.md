# Rocky Blog

**Language:** [中文](../README.md) · **English** · [日本語](./README.ja.md)

Rocky Blog is a static personal blog focused on reading and content discovery; article authoring and translation are handled by the external MuseAI workflow. It is built with **Astro 7, React 19, TypeScript, and Tailwind CSS 4**, using static generation with selectively hydrated interactions. Its visual direction is **Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**: photography-led art direction, expressive editorial typography, asymmetric composition, material surfaces, and precise interaction design.

This repository is maintained as Rocky Blog. Upstream code and design references do not override the product scope or implementation in this repository.

[Round 02 plan and progress](./ROUND-02.md) · [Getting Started](../GETTING-STARTED.md) · [Product Scope](./PRODUCT-SCOPE.md) · [Architecture](./overview/00-overview.md) · [Usage Guide](../src/content/blog/tools/astro-koharu-guide.md)

## Design & engineering showcase

A digital publication for technology, life, and lifelong learning. Photography establishes the atmosphere, editorial typography gives the content structure, and a static architecture supports purposeful, local-first interactions.

**[Visit the live journal ↗](https://imrocky.cv/)** · [Explore an article](https://imrocky.cv/post/container-queries/) · [中文文档](../README.md)

[![Homepage · photographic narrative and featured stories](./assets/showcase/round-02-home.jpg)](https://imrocky.cv/)

<table>
  <tr>
    <td width="50%"><a href="https://imrocky.cv/post/container-queries/"><img src="./assets/showcase/phase-06-article.jpg" alt="Article opening · credited photography, navigation and reading lead" /></a><br /><sub>Article opening · credited photography, navigation and reading lead</sub></td>
    <td width="50%"><img src="./assets/showcase/phase-06-search.jpg" alt="Discovery · full-text results, previews and matched sections" /><br /><sub>Discovery · full-text results, previews and matched sections</sub></td>
  </tr>
  <tr><td colspan="2"><img src="./assets/showcase/phase-06-folds.jpg" width="720" alt="Paragraph folds · local excerpts and source links" /><br /><sub>Paragraph folds · local excerpts and source links</sub></td></tr>
</table>

<sub>The homepage and [dark mobile layout](./assets/showcase/round-02-mobile.jpg) were captured from the local production build on 2026-12-26. The other images show the live site on 2026-12-24 (`1667a77`). All captures use Chromium with an emulated viewport for mobile. For photo credits see the [gallery licensing record](./media/COVER-GALLERY.md).</sub>

## 01 · Design decisions and reader experience

| Design decision | What readers can experience |
| --- | --- |
| Cinematic photography × editorial typography | Panoramic photo sequences, asymmetrical features, copper plate numbering and photographer credits establish one visual identity across the publication. |
| Discovery and continuity | Full-text search, section previews, related reading and a local shelf form a continuous reading journey. |
| Paper-inspired interaction | Paragraph folds, source-linked quotations, selectable code lines, chapter navigation and reader typography controls make the small details useful. |

**Try a reader journey:** [Start at the homepage](https://imrocky.cv/) → [open the featured article](https://imrocky.cv/post/container-queries/) → mark a paragraph → open the folds list and return to its source. Press `/` to open full-text search.

## 02 · Engineering evidence

| Phase 06 verification baseline (2026-12-22 UTC) | Result |
| --- | ---: |
| Unit tests | 249 passed |
| Static build | 161 pages |
| Internal-reference audit | 22,731 checked; zero missing targets |
| Interface locales | 4 (Chinese, English, Japanese, French) |
| Production deployment | Vercel READY |

This is the historical release baseline recorded in [Project Status](./PROJECT-STATUS.md), not a live test count. [Release commit](https://github.com/RockyBabcock/rocky-blog/commit/1667a77ec12e2e4c3e85adfce768d45ebaf5f276) · [CI run](https://github.com/RockyBabcock/rocky-blog/actions/runs/50965341891). Generated pages are not equivalent to original articles or translations; four UI locales do not imply every post is translated.

**Architecture:** Markdown / MDX (MuseAI) → content schema and build validation → Astro static HTML / Pagefind index → selectively hydrated React and local browser state → Vercel static delivery. No runtime database, user accounts or cloud reading-history sync. See the [architecture overview](./overview/00-overview.md).

## Product at a glance

- **Content organization:** featured homepage sections, latest writing, series and weekly posts, categories, tags, archives, timelines, and pagination.
- **Reading experience:** light/dark themes, reader preferences, reading progress, table of contents, focus mode, local reading history, and continue-reading entry points.
- **Discovery:** static full-text search powered by Pagefind, command palette, and site navigation.
- [Further reading](./PHASE-05-DISCOVERY.md#phase-052) pairs photographs with related articles and explains each selection. The shelf can reopen the last section of an unfinished article, even without a bookmark. Filter for five-minute reads or sort by recent activity.
- [Reading an article](./PHASE-05-DISCOVERY.md#phase-053) starts with a gallery of covers from related stories. Press `Shift+F` to browse chapters in focus mode. Select two line numbers to copy a passage of code.
- [Fold a passage](./PHASE-06-READING.md) using the corner beside a paragraph. Revisit marked paragraphs from the toolbar, the end of the article or focus mode. Copy a quote with its source link. Marks stay on your device.
- [My passages](./PHASE-07-RETURN.md) brings marked paragraphs together on the [reading shelf](https://imrocky.cv/en/shelf/#passages). Follow a short excerpt back to its source. The editor’s note pairs an essay with a technical article, and long lead stories offer chapter links.
- Choose **Full frame** to see the uncropped photograph. Use the arrow keys or thumbnails to browse. The last photograph you view stays on the cover when you close the gallery. Use the arrows over the featured image to switch stories.
- [Browse the cover](./PHASE-07-RETURN.md#prints) by dragging sideways. Drag back to cancel. Turn a weekly edition by its folded corner or open the issue by pressing its photograph.
- [Revisit a passage](./PHASE-07-RETURN.md#reading) by dragging across the mountains at the end of an article or using the arrow keys. Select “Back to the text” to jump there. Essays without headings use paragraphs.
- [Browse by section, tag or month](./PHASE-07-RETURN.md#discovery). Swipe the photograph to leaf through a section or follow its count for the full list. Pair two tags to narrow the results. The archive calendar follows the five-minute filter.
- [Return to the photograph](./PHASE-07-RETURN.md#cinema). Open a story from the home page, a category, a tag selection or the calendar. The ribbon on the cover takes you back to the same selection and scroll position.
- **Personal Reading Shelf:** save posts locally, filter by To Read / In Progress / Completed, search and sort saved items, and switch between grid and list views. Category and archive lists also support in-collection search and sorting.
- **Markdown:** GFM, Shiki, KaTeX, Mermaid, Infographic, and Shoka-style containers, tabs, collapsible sections, ruby annotations, and text effects.
- **Protected content:** build-time AES-256-GCM encryption for full posts or selected blocks. This is not server-side access control; see [security boundaries](./PRODUCT-SCOPE.md).
- **Locales:** Chinese (default), English, Japanese, and French. UI dictionaries cover all four; individual posts may not have every translation.
- **SEO and delivery:** canonical URLs, Open Graph, hreflang, sitemap, robots, and static deployment.
- **Visual details:** responsive editorial layouts, a locally stored licensed-photography gallery, refined page transitions, and motion levels that respect reduced-motion preferences.

The product does not include accounts, cloud-synced reading history, comments, analytics, a CMS, a site-wide music player, or RSS subscriptions. See [Product Scope](./PRODUCT-SCOPE.md) for the full list of retained features and non-goals.

## Development

Requirements:

- Node.js `>=22.20.0`
- pnpm `10.28.2`

```bash
git clone https://github.com/RockyBabcock/rocky-blog.git
cd rocky-blog
pnpm install
pnpm dev
```

The development server defaults to port 3000. Set `BLOG_PORT` to override it.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Generate the static site |
| `pnpm audit:links` | Check internal links, images, scripts and SEO references after building |
| `pnpm preview` | Preview the production build |
| `pnpm check` | Run Astro and TypeScript checks |
| `pnpm lint` | Run Biome checks |
| `pnpm test` | Run the core test suite |
| `pnpm knip` | Find unused files and dependencies |
| `pnpm generate:lqips` | Generate low-quality image placeholders |

## MuseAI content intake

All Rocky Blog articles are authored and translated through the external MuseAI workflow. This repository does not include a CMS, browser-based writing room, article-management dashboard, or local-editor integration. Muse delivers validated Markdown / MDX files and any real media assets; the site schema validates and statically renders them.

Start with the [Muse content workflow](./muse/README.md), which links to the frontmatter schema, real directory and category mapping, locale mirrors, supported Markdown syntax, editorial standards, upload checklist, and reusable prompts for new articles, translations, and reviews.

The content root is `src/content/blog/`. Chinese source articles live under the category folders; translations mirror each relative path under `en/`, `ja/`, or `fr/`. Site identity, locales, navigation, series, theme, and motion remain configured in `config/site.yaml`.

Run `pnpm build` to generate `dist/` and deploy it to a static host. No application server or database is required.

## Documentation

- [Product Scope](./PRODUCT-SCOPE.md)
- [Frontend Design & Implementation Prompt](./FRONTEND-DESIGN-PROMPT.md)
- [Expanded Interface Design Research](./design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md)
- [Editorial Design References & Rocky Adaptation](./design/EDITORIAL-REFERENCE-AND-ADAPTATION.md)
- [Cover Gallery & Image Licensing](./media/COVER-GALLERY.md)
- [Muse Content Workflow](./muse/README.md)
- [Project Status and Agent Handoff](./PROJECT-STATUS.md)
- [Getting Started](../GETTING-STARTED.md)
- [Architecture Overview](./overview/00-overview.md)
- [Internationalization and SEO](./overview/11-i18n-and-seo.md)
- [Contributing](../CONTRIBUTING.md)
- [AI Agent Guidelines](../AGENTS.md) — shared rules also linked by [Gemini](../GEMINI.md), [Claude Code](../CLAUDE.md), and [GitHub Copilot](../.github/copilot-instructions.md).

## License

Rocky Blog is distributed under [AGPL-3.0](../LICENSE). Review the license and applicable upstream notices before redistributing modified versions.
