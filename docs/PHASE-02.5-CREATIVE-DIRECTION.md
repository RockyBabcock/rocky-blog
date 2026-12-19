# Rocky Blog — Phase 02.5: Creative Art Direction, Visual Excellence & Advanced UI/UX Exploration

**Date:** 2026-12-19  
**Site:** Rocky Blog (`https://imrocky.cv` · Owner: Rocky Babcock)  
**Baseline:** Astro 7 · React 19 · TypeScript · Tailwind CSS 4 · Motion · Nanostores · Pagefind · 197 static HTML pages · 26 curated local gallery plates · 4 locales (`zh`, `en`, `ja`, `fr`)  
**Preceding Milestones Preserved:** Phase 01 Architecture & Link Integrity (`0` broken links), Phase 02 Reader UX & Accessibility (WCAG AA contrast, `44px` mobile touch targets, keyboard focus trap, offline bundled UI icons, zero horizontal overflow from `320px` to `1440px`).

---

## 1. Independent Design Audit (Stage 1)

This audit combines full source-level inspection of Rocky Blog's layouts, components, and stylesheets with direct Chromium viewport inspection (`1440×900` Light, `1440×900` Dark, and `/post/getting-started` baseline captures). It identifies **22 specific, non-trivial visual and experiential opportunities** that separate a clean, accessible blog from an unmistakable, museum-grade personal publication.

| # | Page / Component | Current Problem | Why It Matters | Proposed Solution | Expected Improvement | Complexity |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | **Global Brand Identity** (`Header.astro`, `Footer.astro`, `BotanicalMarks.astro`) | Site brand is plain uppercase `ROCKY-BLOG` text with no bespoke visual emblem; dividers rely on generic small diamonds. | Without an authentic personal mark, the blog reads like an anonymous theme installation rather than Rocky Babcock's authored publication. | Design a crisp, geometric inline-SVG **RB Editorial Monogram & Meridian Crest** (`BrandMark.astro`) deployed consistently across Header, Hero masthead, Sidebar colophon, Article closing seal, and Footer signature. | Immediate publication-grade recognition and cohesive visual DNA across every route. | Medium |
| 02 | **Homepage Hero Proportions** (`Cover.astro`, `cover.css`) | Desktop hero occupies `72svh` (`648px` at `1440×900`), leaving only the top edge of Featured Showcase imagery above the fold—zero article titles are visible on initial load. | Readers must scroll before encountering a single piece of writing, weakening editorial pull and above-the-fold information scent. | Calibrate desktop homepage hero to `58svh` (`min-h-[27.5rem] max-h-[37rem]`) with tightened vertical masthead choreography so the photography stays cinematic while the Featured Showcase headline and lead card enter the opening viewport. | Stronger first-impression rhythm: monumental photography + immediate editorial entry. | Low |
| 03 | **Dark Mode Paper Surface Pattern** (`editorial-system.css`) | `.editorial-paper-surface` paints a `9px × 9px` radial dot matrix (`hsl(var(--primary) / 0.14)`). In Dark Mode screenshots this renders as a busy cyan pegboard grid across the entire main column. | Visual noise fatigues the eye during long reading sessions and clashes with the calm obsidian gallery aesthetic. | Replace the dot matrix with an ultra-subtle directional cotton-paper / obsidian-slate tonal sheen (`linear-gradient` + crisp `1px` top meridian edge highlight) that breathes quietly in both themes. | Vastly calmer, more refined dark and light reading canvases with higher perceived craft. | Low |
| 04 | **Article / Archive Cover Transition** (`Cover.astro`, `wave.tsx`, `cover.css`) | Non-homepage covers still render the inherited animated white `<WaveSvg />` blob, colliding visually with the photographer credit plate (`PLATE \| Jebulon`) and clashing with the homepage's architectural `.hero-horizon-seam`. | A wavy cartoon silhouette undermines the mature editorial tone established on the homepage and creates a jarring cross-page discontinuity. | Replace the visual wave transition on non-homepage covers with the unified architectural **Meridian Horizon Seam** (hairline edge + calibrated shadow fade + unobstructed photographer plate positioning) while retaining clean DOM compatibility. | Cohesive architectural transition across homepage, article, archive, and category covers. | Medium |
| 05 | **Article Cover Metadata Pill** (`Cover.astro`) | Article date, word count, and reading time sit inside a heavy dark rounded box (`rounded-lg bg-black/38 border-white/16`) directly beneath the H1. | Boxed dark pills over photography read like generic dashboard badges and interrupt the typographic elegance of the display headline. | Replace the boxed pill with an unboxed **Editorial Datum Strip** flanked by delicate hairline rules, tabular numerals, and calibrated scrim legibility. | Cleaner monograph title plate with unobstructed photographic depth. | Low |
| 06 | **Hero Action Hierarchy** (`Cover.astro`, `cover.css`) | Three hero buttons (`探索文章`, `我的周刊`, `搜索文章 /`) sit in a flat row with near-equal visual weight, and the search button duplicates the adjacent Header and Right Rail search controls. | Competing CTAs blur the primary reading path and add button-bar clutter over landscape photography. | Elevate `Explore Writing` into the clear primary moss-ink CTA, style the series shortcut as an understated architectural ghost link, and refine the `/` search trigger into a quiet monospace command affordance while preserving `[data-hero-search-trigger]` accessibility and tests. | Unmistakable visual hierarchy without removing any entry point. | Low |
| 07 | **Left Sidebar Author Identity** (`HomeInfo.astro`, `sider.css`) | Desktop sidebar uses a centered square avatar with faint diagonal leaf watermarks and generic centered bio/stats—resembling a standard template profile card. | The left rail is permanently visible across desktop browsing; generic styling wastes prime identity real estate. | Re-compose `HomeInfo.astro` into an **Editor's Colophon Plate**: structured top datum (`EDITOR · COLOPHON`), precision corner-tick portrait frame, RB crest accent, crisp serif author lockup, hairline-ruled 3-column archive ledger, and quieter active nav rail. | Author rail feels bespoke, structured, and authentically editorial. | Medium |
| 08 | **Right Utility Rail Box Fatigue** (`HomeRightRail.astro`, `RightRailWidgets.tsx`) | Right rail stacks separate rounded bordered cards (`Search`, `Reading Shelf`, `Recent Reading`, `Series Progress`, `Archive Ledger`) adjacent to the floating utility dock, creating dense box-on-box weight. | Heavy card borders on utility companions compete with the primary editorial showcase in the center column. | Harmonize the right rail into a calmer **Editorial Companion Sheet** using recessed T2 ledger surfaces, continuous hairline internal dividers, refined monospace section headers, and crisp optical spacing away from the floating dock. | Center writing column commands primary attention; right rail becomes a refined companion. | Medium |
| 09 | **Surface & Elevation Monotony** (`shadcn.css`, `editorial-system.css`) | Most cards, sheets, and panels share the exact same `--card` fill, `--border`, and `--ed-surface-shadow`, flattening hierarchy between hero showcase plates, article lists, and utility widgets. | When every container has identical visual elevation, the eye cannot distinguish flagship curated content from archival metadata. | Establish a formal **5-Tier Material System** (`T0` Limestone/Obsidian Canvas → `T1` Honed Paper Sheet → `T2` Recessed Archival Ledger → `T3` Deep Obsidian Monograph Plate → `T4` Scrimmed Photographic Frame) tokenized in `shadcn.css`. | Rich, immediately legible spatial hierarchy in both Light and Dark themes. | Medium |
| 10 | **Featured Showcase Composition** (`FeaturedShowcase.astro`, `home-editorial.css`) | Lead card and secondary stack share similar padding and visual weight; the lead photo overlay badge (`01 \| Balon Greyjoy`) feels slightly heavy and boxy. | The opening editorial showcase should command front-page magazine presence and clearly separate curated picks from the chronological feed below. | Sharpen the 1.55fr / 1fr spread: elevate the lead card with architectural crop framing, subtle folio index bar, refined display headline scale, and a clean open-ruled secondary dossier list with zero nested-card clutter. | Stronger magazine front-page pacing and immediate contrast against Latest Writing. | Medium |
| 11 | **Latest Writing Rhythm** (`PostList.astro`, `PostItemCard.astro`, `CompactPostRow.astro`) | `#01` Lead, `#02–#03` Twin cards, and `#04+` Compact rows already vary in layout, but the compact rows still include tiny low-impact thumbnails that duplicate gallery covers and visually clutter the chronological scan. | Repeating small cropped covers across 7+ compact rows dilutes photographic scarcity and slows date/title scanning. | Keep photographic richness on `#01` Lead and `#02–#03` Twin Gallery Plates while refining `#04+` Compact rows into a razor-sharp **Swiss Chronological Ledger** (tabular date column, crisp title, restrained category taxonomy, subtle left-edge copper/moss hover rule, and preserved bookmark/save affordance). | Dramatic photographic pacing contrast + effortless high-speed scanning. | Medium |
| 12 | **Series & Weekly Exhibition Plate** (`SeriesShowcase.astro`, `SeriesShowcaseProgress.tsx`) | The dark showcase card is already distinctive, yet its internal typography, volume metadata, and chapter progress feel slightly flat against its large footprint. | As the signature dark band in Light mode (and deepest obsidian plate in Dark mode), it deserves collectible monograph craftsmanship. | Add subtle architectural meridian contour hairlines, an embossed copper folio tag (`EDITION · SERIES`), sharper serif display scale, refined progress indicator bar, and elevated chapter/CTA alignment. | Turns the mid-page break into a memorable exhibition spread. | Medium |
| 13 | **Explore Topics & Tag Specimen Band** (`ExploreTopics.astro`, `CategoryCards.astro`) | Weighted tag cloud mixes raw font-size jumps inside a plain muted box; photographic category cards have good covers but their front/back metadata alignment can be tightened. | Topic exploration should feel like opening a curated archive index, not a 2010s WordPress tag cloud. | Frame the tag cloud as an **Archival Typographic Specimen** with refined serif display treatment for top-tier topics, copper/moss hairline hover underlines, superscript counts, and crisp index folio numerals on Category Cards. | Elevates taxonomy discovery into a tactile editorial highlight. | Medium |
| 14 | **Editorial Timeline Density & Signal** (`EditorialTimeline.astro`) | Year headers (`2026`, `2025`, `2024`) and post rows sit on a subtle spine, but year volume differences are only readable by counting rows or reading small count text. | A chronological archive should reward quick temporal orientation while staying strictly honest to real post counts. | Pair oversized tabular display year numerals with a proportional hairline volume indicator derived strictly from each year's actual post count, plus sharper node geometry and hover micro-shifts. | Instant chronological legibility with zero fabricated data. | Low |
| 15 | **Footer Publication Anti-Climax** (`Footer.astro`) | The current footer has clean 3-column content (`COLOPHON`, `INDEX LEDGER`, `DIRECTORY`) but terminates abruptly with small text and no memorable brand signature. | Print magazines and flagship portfolios end with an authoritative closing spread that anchors the brand in memory. | Craft a **Publication Closing Spread**: architectural double horizon rule centered by the `RB` colophon crest, an expressive oversized display wordmark (`Rocky Blog`), tightened ledger/directory alignment, and a tactile Back-to-Top control. | Gives every page an unmistakable, dignified closing cadence. | Medium |
| 16 | **Article Reading Toolbar & Series Banner** (`src/pages/post/[...slug].astro`) | Top reading toolbar (`Home > Category` + Save/Focus/Share) and the series context strip sit tightly stacked with competing borders inside the article sheet. | The transition from cover photography into deep reading should feel calm, uncluttered, and intentionally paced. | Streamline the top reading bar with a clean hairline bottom rule, consistent 34px/44px control geometry, and a quieter recessed editorial note bar for series navigation. | Calmer entry into long-form articles with higher scan clarity. | Low |
| 17 | **Summary Panel Presentation** (`SummaryPanel.tsx`) | The collapsible summary panel looks like a generic accordion bar (`人工摘要` + chevron) with plain background fill. | An author-written abstract is an editorial value-add and should look like a curated monograph headnote. | Restyle `SummaryPanel` into a tactile **Editor's Abstract Plate** with subtle corner index mark, warm copper-tinted accent rule when expanded, refined serif/sans lead contrast, and smooth accessible disclosure. | Turns article summaries into a signature reading ritual. | Low |
| 18 | **Long-Form Prose & Opening Rhythm** (`markdown.css`, `post.css`) | Article body copy starts immediately at uniform weight; `h2` borders are plain gray lines; blockquotes have solid top rules but lack monograph typographic poise; end-of-article `END` divider is minimal. | Long-form reading is the core purpose of Rocky Blog; micro-typographic details dictate whether reading feels utilitarian or pleasurable. | Elevate `.prose > p:first-of-type` subtly (refined optical lead presence), refine `h2` chapter dividers with short moss/copper meridian ticks, add typographic quotation poise to blockquotes, tighten table header craft, and upgrade the post closing divider into a bespoke **RB Publication End Colophon** paired with elevated Prev/Next monograph cards. | Deeply satisfying magazine-grade reading experience across all 4 locales. | Medium |
| 19 | **Header Brand Lockup & Scrolled Capsule** (`Header.astro`, `header.css`) | Over covers, the brand text lacks an icon/mark; when scrolled, `.header-capsule` blends somewhat softly against light limestone backgrounds. | The header is the primary persistent landmark across all 197 pages. | Pair the desktop brand wordmark with our compact geometric `RB` monogram (preserving `320px` mobile width & `993px` French nav fit with zero collision), refine the scrolled capsule border/shadow rim lighting, and sharpen active nav indicator precision. | Immediate visual polish on both hero arrival and deep scrolling. | Low |
| 20 | **Photographer Plate Consistency** (`Cover.astro`, `FeaturedShowcase.astro`) | Hero plates display `PLATE \| Photographer · PROVIDER`, while Featured cards omit uniform editorial framing and article covers suffer from wave overlap near the plate. | Local rights-cleared landscape photography is one of Rocky Blog's strongest assets; attribution should feel like museum wall plaques, never awkward watermarks. | Standardize crisp frosted dark gallery plaques positioned safely inside architectural margins across Hero, Article Cover, and Featured Lead plates, always linking directly to `sourceUrl`. | Respects photographic provenance while enhancing gallery authenticity. | Low |
| 21 | **Dark Theme Tonal Warmth & Separation** (`shadcn.css`) | Dark mode surface (`--card: #171B21`) and canvas (`--background: #111418`) are close in luminance (`~4%` delta) and rely on the removed dot pattern to show structure. | Without refined tonal layering and crisp hairline borders, dark mode cards flatten into one uniform charcoal slab. | Tune Dark Mode elevation tokens (deep charcoal canvas, honed slate sheet, recessed obsidian ledger, warm alabaster bone ink, luminous sage & burnished copper accents) while strictly preserving WCAG AA/AAA contrast ratios. | Independent, nocturnal gallery atmosphere in Dark Mode—never an inverted afterthought. | Low |
| 22 | **Interactive Feedback & Motion Discipline** (`editorial-system.css`, `home-editorial.css`, `cover.css`) | Some card hovers mix heavy translate lifts with soft shadows while micro-controls lack crisp hairline border response. | Editorial craft favors decisive, restrained physicality (precision shifts, hairline illumination, gentle photographic ken-burns) over bouncy SaaS hover cards. | Standardize motion choreography around tactile hairline illumination, `2px` maximum lift on primary plates, `1.035` slow photographic scale (`650ms cubic-bezier(0.22, 1, 0.36, 1)`), and 100% respect for `prefers-reduced-motion` and `[data-motion="reduced"]`. | Cohesive, calm, high-craft interaction feel throughout the site. | Low |

---

## 2. Creative Exploration — Four Structural Art Directions (Stage 2)

Before selecting a final direction, we explored four genuinely distinct structural and artistic philosophies for Rocky Blog. Each was evaluated against Rocky Babcock's identity (independent engineer, writer, landscape photography curator), multilingual scope (`zh`/`en`/`ja`/`fr`), and strict `PRODUCT-SCOPE.md` boundaries.

### Concept A: *The Independent Editorial* (Print Monograph & Literary Quarterly)
- **Visual Reference Worlds:** *Kinfolk*, *Cereal Magazine*, *The New Yorker*, Swiss book typography.
- **Layout Grammar:** Generous unboxed white space, stark hairline rules instead of cards, oversized literary serif headlines, wide portrait margins, ultra-quiet navigation.
- **Color & Surface:** Pure warm ivory paper (`#FAF8F4`), deep charcoal ink (`#181817`), single oxblood or forest accent; minimal elevation shadows.
- **Strengths:** Timeless literary elegance; extraordinary long-form reading focus; zero visual clutter.
- **Risks / Trade-offs:** Purely unboxed layouts can weaken scan clarity on Rocky Blog's rich interactive widgets (Reading Shelf, Series Progress, Search Command Desk, multi-rail desktop shell).

### Concept B: *The Explorer's Atlas* (Cartographic Field Journal & Topographic Survey)
- **Visual Reference Worlds:** Ordnance Survey plates, *National Geographic* archival atlases, Leica field notebooks, alpine topographic maps.
- **Layout Grammar:** Coordinate-indexed section headers, subtle topographic horizon lines, tabular ledger grids, specimen tags, numbered photographic plates with strict provenance strips.
- **Color & Surface:** Limestone parchment, mineral slate, alpine forest green, weathered bronze/copper, dark basalt night-map mode.
- **Strengths:** Celebrates Rocky Blog's landscape photography gallery (`26` real landscape plates) and technical precision; deeply memorable personal theme.
- **Risks / Trade-offs:** Over-indexing on cartographic metaphors risks feeling theatrical or decorative if coordinates/telemetry are fabricated (which `PRODUCT-SCOPE.md` and honesty rules strictly forbid).

### Concept C: *The Contemporary Digital Archive* (Swiss Modernist Museum Catalogue)
- **Visual Reference Worlds:** MoMA Digital Collection, *Read.cv*, *Linear* / *Vercel* craft precision, Braun/Dieter Rams industrial clarity.
- **Layout Grammar:** Mathematical modular grids, strict Swiss index tables for posts and archives, crisp monospace metadata, high-contrast black/bone dark gallery plates, disciplined micro-interactions.
- **Color & Surface:** Cool architectural concrete/alabaster, obsidian dark plates, crisp hairline borders, restrained signal accents.
- **Strengths:** Razor-sharp usability, fast scanning across archives/search/reading shelf, ultra-clean technical credibility.
- **Risks / Trade-offs:** Can drift toward cold corporate minimalism if stripped of warm tactile paper materials and literary warmth.

### Concept D (Selected Synthesis): ***Meridian Press — The Tactile Field Monograph***
- **Core Idea:** Synthesize the **literary poise of Concept A**, the **landscape-first provenance & horizon grammar of Concept B**, and the **Swiss architectural rigor of Concept C** into a cohesive, unmistakable personal publication system built exclusively around **real content** (zero fake coordinates, zero fabricated telemetry).
- **Signature Visual Identity:**
  - **The `RB` Editorial Monogram & Meridian Crest**: An architectural geometric monogram combining an engraved `R·B` typographic seal with a delicate horizontal meridian axis and compass diamond. It acts as Rocky Babcock's publisher colophon across the header, hero masthead, sidebar dossier, article end-seal, and footer closing spread.
  - **The Horizon Seam Grammar**: Every photographic cover—homepage and article alike—meets the reading canvas through a crisp architectural horizon seam rather than a generic curved wave.
  - **Tactile Materiality Without Noise**: Warm cotton-rag limestone sheets in Light Mode and honed obsidian-slate galleries in Dark Mode, differentiated across five purposeful material tiers (`T0`–`T4`) with hairline rules, architectural corner ticks, and zero noisy dot grids.
  - **Photography-First Pacing**: Monumental full-bleed covers and large `#01`–`#03` photographic plates contrasted deliberately against calm, image-free Swiss chronological ledgers (`#04+` rows and Timeline), maximizing the emotional impact of every local photograph.

#### Concept Selection Matrix
| Criterion | Concept A (Editorial) | Concept B (Atlas) | Concept C (Archive) | Concept D (Meridian Press) |
| :--- | :---: | :---: | :---: | :---: |
| Memorable Personal Identity | High | Very High | Medium | **Very High** |
| Long-Form CJK + Latin Readability | Very High | Medium | High | **Very High** |
| Landscape Photography Showcase | High | Very High | Medium | **Very High** |
| Interactive Utility Harmony (Shelf, TOC, Search) | Medium | Medium | Very High | **Very High** |
| Zero Fabrication / Product-Scope Fit | High | Medium | High | **Very High** |

**Decision:** Implement **Concept D (*Meridian Press — The Tactile Field Monograph*)** across the full design token system, brand identity components, homepage composition, navigation/footer chrome, and article reading experience.

---

## 3. Visual Identity, Color Architecture & Design Token System (Stage 3)

### 3.1 Bespoke Personal Identity: The `RB` Monogram & Meridian Grammar
Created as a dedicated, zero-dependency, pure-SVG Astro component (`src/components/common/BrandMark.astro`) using `currentColor` and `1.15px` architectural strokes:
1. **`monogram` (`24×24`)**: Compact rectangular architectural publisher frame (`RB` geometric glyph + subtle corner register notch) used beside the header wordmark on desktop (`hidden sm:inline-flex` / calibrated for `320px` & `993px` safety) and in the Hero masthead eyebrow.
2. **`masthead-seal` (`34×34`)**: Editorial colophon crest with meridian cross-axis and engraved `RB` initials for the Left Sidebar Editor Plate.
3. **`colophon-crest` (`44×28`)**: Symmetrical horizontal meridian seal (`— ◇ RB ◇ —`) anchoring the Article Closing Colophon and Footer Publication Closing Spread.
4. **`horizon-divider`**: Wide hairline rule centered by a subtle meridian notch for major publication transitions.

### 3.2 Dual-Theme Art Direction & 5-Tier Material Elevation

Both themes are independently art-directed and strictly maintain WCAG AA/AAA text contrast (`>= 4.5:1` body, `>= 3:1` UI controls).

#### Light Theme — *Archival Limestone & Alpine Moss*
| Tier / Role | Token | Value (HSL / Hex) | Usage |
| :--- | :--- | :--- | :--- |
| **T0 Canvas** | `--background` / `--surface-canvas` | `40 24% 94%` (`#F3F0EA`) | Warm limestone publication backdrop |
| **T1 Archival Paper** | `--card` / `--surface-paper` | `40 30% 98%` (`#FBFAF7`) | Primary reading sheets, article body, featured showcase |
| **T2 Recessed Ledger** | `--surface-ledger` | `38 18% 91.5%` (`#ECE8E0`) | Right rail companion, abstract headnotes, tag specimen tray |
| **T3 Obsidian Plate** | `--surface-plate` | `204 20% 10%` (`#141A1E`) | Series & Weekly collectible dark exhibition spread |
| **T4 Photographic Frame** | `--surface-scrim` | Multi-stop charcoal scrim | Hero, article covers, category folios |
| **Primary Ink** | `--foreground` | `220 18% 12%` (`#191D24`) | High-contrast graphite ink (`> 14:1` on T1) |
| **Secondary Ink** | `--muted-foreground` | `215 11% 34%` (`#4D5661`) | Metadata, dates, descriptions (`> 6.5:1` on T1) |
| **Primary Accent (Alpine Moss)** | `--primary` | `164 41% 25%` (`#25594B`) | Primary CTA, active TOC, links, focus indicators |
| **Secondary Accent (Weathered Copper)** | `--accent-copper` | `24 44% 41%` (`#965D3B`) | Index numerals, folio accents, meridian highlights |
| **Architectural Hairline** | `--border` / `--rule-hairline` | `35 16% 82%` (`#D8D1C5`) | Crisp editorial rules and framing borders |

#### Dark Theme — *Obsidian Slate & Luminous Sage*
| Tier / Role | Token | Value (HSL / Hex) | Usage |
| :--- | :--- | :--- | :--- |
| **T0 Canvas** | `--background` / `--surface-canvas` | `215 18% 7.5%` (`#101318`) | Deep nocturnal basalt-graphite backdrop |
| **T1 Honed Slate Sheet** | `--card` / `--surface-paper` | `215 16% 11.2%` (`#181D24`) | Primary reading sheets with subtle luminous top hairline |
| **T2 Recessed Obsidian** | `--surface-ledger` | `215 17% 9.2%` (`#13171D`) | Companion utility panels, abstract headnotes, tag tray |
| **T3 Deep Exhibition Plate** | `--surface-plate` | `204 22% 7.5%` (`#0F1418`) | Series exhibition spread with warm copper border sheen |
| **Primary Ink** | `--foreground` | `38 22% 91%` (`#ECE8E1`) | Warm alabaster bone ink (zero sterile pure-white glare) |
| **Secondary Ink** | `--muted-foreground` | `214 14% 66%` (`#9CA7B5`) | Crisp metadata (`> 6.2:1` on T1) |
| **Primary Accent (Luminous Sage)** | `--primary` | `163 42% 62%` (`#75C8B0`) | Calm luminous editorial emerald-sage |
| **Secondary Accent (Burnished Copper)** | `--accent-copper` | `28 54% 64%` (`#D59D71`) | Folio numbers, meridian highlights, active markers |
| **Architectural Hairline** | `--border` / `--rule-hairline` | `215 14% 20%` (`#2B323D`) | Subtle rim-lit structural rules |

### 3.3 Typography Hierarchy & Script Parity
- **Display Serif (`--font-display`)**: `Cormorant Garamond Variable` (optically calibrated `108%` size-adjust) paired with refined CJK Songti / Source Han Serif / Hiragino Mincho fallbacks. Used for Hero title (`clamp(2.5rem, 5.2vw, 4.4rem)`), Article H1, Section display titles, Footer signature wordmark, and English/French pull-quotes.
- **Editorial Sans (`--font-body`)**: `Plus Jakarta Sans Variable` paired with PingFang SC / Hiragino Sans / Microsoft YaHei UI. Used for UI chrome, navigation, and default body reading (`1rem` / `1.8` line-height / `78ch` max measure).
- **Precision Mono (`--font-mono`)**: `JetBrains Mono Variable` with tabular numerals (`font-variant-numeric: tabular-nums`). Exclusively for editorial folio indices (`01 / FEATURED`), dates (`2026-12-18`), word counts, reading times, keyboard hints (`/`, `⌘K`), and photo provenance plates.

### 3.4 Motion & Interaction Choreography
- **Signature Timing Curve**: `cubic-bezier(0.22, 1, 0.36, 1)` (swift departure, calm editorial settling).
- **Photographic Hover**: `scale(1.035)` over `650ms` inside `overflow: hidden` frames—never jarring zooms.
- **Card / Row Hover**: Crisp border illumination (`--primary / 0.38`) + subtle hairline reveal or max `2px` lift—never bouncy SaaS shadows.
- **Reduced Motion**: Every transition, scroll reveal, and hover transform respects `@media (prefers-reduced-motion: reduce)` and `html[data-motion="reduced"]`.

---

## 4. Implementation Summary & Before/After Transformation (Stage 4)

### 4.1 Complete File Inventory (Created & Modified)

| File | Action | Architectural & Visual Purpose |
| :--- | :--- | :--- |
| `docs/PHASE-02.5-CREATIVE-DIRECTION.md` | Created | Phase 02.5 audit, 4-concept exploration, Meridian Press design system, verification log, and 100-point evaluation |
| `src/components/common/BrandMark.astro` | Created | Bespoke geometric inline-SVG **RB Editorial Monogram & Meridian Crest** (`monogram`, `masthead-seal`, `colophon-crest`, `horizon-divider`) |
| `src/styles/theme/shadcn.css` | Modified | Added 5-tier material elevation tokens (`--surface-canvas`, `--surface-paper`, `--surface-ledger`, `--surface-plate`, `--surface-plate-foreground`, `--accent-copper`, `--rule-hairline`, `--rule-meridian`) for Light & Dark themes |
| `src/styles/theme/editorial-system.css` | Modified | Replaced noisy 9px dot matrix on `.editorial-paper-surface` with cotton-rag / honed-slate linear sheen + top moss-to-copper meridian highlight; added `.editorial-ledger-surface`, `.brand-mark` SVG fill overrides, unboxed `.cover-meta-bar` Editorial Datum Strip, lead-paragraph poise, and refined `h2` / `.article-end-colophon` rules |
| `src/components/ui/cover/Cover.astro` | Modified | Calibrated homepage hero height (`54svh`, `min-h-[25.5rem]`, `max-h-[34.5rem]`) to pull Featured Showcase headlines above the fold; added `BrandMark` to homepage masthead; differentiated hero CTA roles (`data-primary`, `data-variant="ghost"`, `data-variant="quiet"`); replaced legacy `<WaveSvg />` on non-homepage covers with architectural `.hero-horizon-seam`; positioned `.cover-photo-credit` cleanly at `right-6 bottom-5` |
| `src/styles/components/cover.css` | Modified | Tuned `.cover-scrim--homepage`, architectural `.hero-horizon-seam`, and `.cover-photo-credit` elevation and contrast |
| `src/components/layout/Header.astro` & `src/styles/components/header.css` | Modified | Paired desktop wordmark with `<BrandMark variant="monogram" />` (auto-hidden at `993px–1120px` to preserve French `/fr/` nav breathing room); refined scrolled `.header-capsule` rim-light and border precision |
| `src/components/layout/HomeInfo.astro` & `src/styles/components/sider.css` | Modified | Upgraded desktop sidebar into an **Editor's Colophon Plate** (`EDITOR · COLOPHON` datum bar + `BrandMark`, architectural portrait frame, 3-column hairline monospace ledger stats; removed faint corner watermark) |
| `src/components/home/FeaturedShowcase.astro` | Modified | Standardized lead plate photography attribution using linked `<PhotoCredit compact />` paired cleanly with folio numeral `01` |
| `src/components/home/EditorialTimeline.astro` & `src/styles/components/home-editorial.css` | Modified | Added proportional moss-to-copper hairline volume bars derived strictly from real annual post counts; shifted right rail & tag band to Tier 2 recessed ledger surfaces (`--surface-ledger`); elevated `.series-exhibition-band` (Tier 3 obsidian plate); tuned `.featured-lead-card` (`min-height: 23rem`) for above-the-fold headline reveal |
| `src/components/layout/Footer.astro` | Modified | Upgraded into a **Publication Closing Spread**: centered horizon rule with `<BrandMark variant="colophon-crest" />`, `2rem` `Rocky Blog` display serif signature, `COLOPHON · EDITION` header, recessed `INDEX LEDGER` stats tray, and `DIRECTORY` links |
| `src/pages/post/[...slug].astro`, `src/components/post/SummaryPanel.tsx`, `src/styles/components/post.css` | Modified | Replaced article closing `END` divider with `<BrandMark variant="colophon-crest" />`; tightened reading toolbar spacing; upgraded `SummaryPanel` into a tactile recessed **Editor's Abstract Plate**; refined `.post-pagination-card` prev/next folio cards with reduced-motion parity |

### 4.2 Visual Before / After Findings (Live Browser Captures at `1440×900` & `390×844`)

1. **Above-the-Fold Composition (Homepage Light & Dark)**:
   - *Before*: `66svh` hero pushed Featured Showcase headlines below the fold; all three hero buttons had identical glass treatments; header used plain text without a brand mark.
   - *After*: `54svh` hero paired with `23rem` `.featured-lead-card` pulls both the lead Featured article headline (`示例周刊 Vol.3 | 写作环境`) and the secondary headline (`欢迎使用 Rocky Blog`) cleanly above the fold at `1440×900`. Three distinct CTA weights (solid alpine-moss primary, architectural ghost secondary, quiet monospace search trigger with `/` keycap) clarify entry hierarchy immediately.
2. **Dark Mode Material Clarity**:
   - *Before*: `.editorial-paper-surface` carried a dense 9px cyan dot-matrix pattern that produced moiré/pegboard clutter across dark surfaces and flattened card contrast.
   - *After*: Clean 3-tier obsidian hierarchy (`#101318` basalt canvas → `#181D24` honed slate sheet with top moss-to-copper meridian line → `#13171D` recessed companion rail) delivers serene nocturnal legibility with zero visual noise.
3. **Article Cover & Reading Surfaces**:
   - *Before*: Non-homepage covers still rendered the inherited white `<WaveSvg />` wave cutout, colliding visually with the architectural homepage seam and crowding `.cover-photo-credit`; metadata sat in a dark rounded pill.
   - *After*: Unified `.hero-horizon-seam` across homepage and article covers, unboxed top/bottom hairline `.cover-meta-bar`, unobstructed `PLATE | Jebulon · WIKIMEDIA` plaque, tactile recessed `人工摘要` Abstract Plate, and centered `— ◆ [RB] ◆ —` article closing colophon above warm-sand prev/next folio cards.
4. **Publication Closing Spread & Timeline**:
   - *Before*: Standard utility footer with low typographic contrast; timeline years showed plain text counts only.
   - *After*: Proportional moss-to-copper annual volume bars visualize real archive cadence; Footer anchors the page as a genuine print-monograph closing spread with centered `RB` Colophon Crest, oversized serif wordmark, and recessed `INDEX LEDGER`.

---

## 5. Self-Critique & Refinement Pass (Stage 5)

Inspecting Round 1 live Playwright captures (`p25-after-home-light.png`, `p25-after-home-dark.png`, `p25-after-article.png`, `p25-after-mobile.png`) surfaced two genuine defects that automated unit tests and compilation could not catch:

1. **Defect #1 (High Severity — Fixed in Round 2): `BrandMark` SVGs rendered as solid filled squares.**
   - *Diagnosis*: `src/styles/global/reset.css` declares `svg { fill: currentColor; }`. In CSS cascade order, an author stylesheet rule overrides SVG presentation attributes (`fill="none"`), turning every `<rect>` inside `BrandMark.astro` into a solid white/moss block in the Header, Hero masthead, and `EDITOR · COLOPHON` plate.
   - *Fix*: Added `.brand-mark, .brand-mark :where(rect, circle, path, line, polyline) { fill: none; }` and `.brand-mark .brand-mark-fill { fill: currentColor; stroke: none; }` in `src/styles/theme/editorial-system.css`, tagged the two intentional meridian diamond accents in `colophon-crest` with `.brand-mark-fill`, and sharpened inner `RB` monogram stroke weights (`1.45px` / `1.4px`) for crisp `20px–22px` rendering.
   - *Verification*: Round 2 captures (`p25-r2-home-light.png`, `p25-r2-home-dark.png`, `p25-r2-home-footer.png`, `p25-r2-article-end.png`) confirm razor-sharp hollow `RB` monograms across Header (hero & scrolled capsule), Hero eyebrow, Sidebar Colophon, Article End, and Footer.
2. **Defect #2 (Medium Severity — Fixed in Round 2): Lead Featured headline still clipped by ~35px at `1440×900`.**
   - *Diagnosis*: In Round 1 (`58svh` hero + `27rem` lead card), the lead card's photo and `置顶 / 周刊` metadata were visible at `y = 900`, but `示例周刊 Vol.3 | 写作环境` sat just below the bottom fold.
   - *Fix*: Calibrated desktop homepage hero to `h-[54svh] min-h-[25.5rem] max-h-[34.5rem]` and `.featured-lead-card` desktop `min-height` to `23rem`.
   - *Verification*: Round 2 captures confirm both lead and secondary Featured titles render completely above the fold at `1440×900` in both Light and Dark themes without compressing hero atmosphere.

---

## 6. Verification Report (Stage 6)

All commands below were executed after the final code changes of Round 2:

| Check | Command | Observed Result |
| :--- | :--- | :--- |
| **Production Build** | `compile_applet` (`npm run build` + Pagefind index) | **PASSED** — 197 static HTML pages compiled cleanly with zero build errors |
| **Code & CSS Lint** | `lint_applet` (`npm run lint`) | **PASSED on all Phase 02.5 files** (0 errors across every file created or modified in Phase 02.5; 2 pre-existing unrelated formatting warnings remain untouched in `src/components/common/BotanicalMarks.astro` and `src/store/modal.ts`) |
| **Internal Link Integrity** | `npm run audit:links` | **PASSED** — `Checked 22040 internal references across 197 pages. Missing targets: 0` |
| **Unit & Integration Tests** | `node --import tsx --test $(find src -name '*.test.ts' \| sort) tests/site/audit-links.test.mjs` | **PASSED** — `227 / 227` tests passed across `26` suites (`fail 0`) |
| **Dead Code / Unused Exports** | `npm run knip:strict` | **PASSED** — 0 unused files, dependencies, or unresolved imports |
| **Responsive & A11y Matrix** | `CHROMIUM_PATH=... node tests/site/reader.browser.mjs` | **PASSED** at `320px`, `390px`, `768px`, `993px`, and `1440px` (zero horizontal overflow, bundled offline icons, keyboard skip-link, focus-trapped search dialog, Escape-closable touch drawer) |
| **Live Browser Visual Audit** | `playwright-cli` Round 1 + Round 2 (`1440×900` Light/Dark/Footer/Article + `390×844` Mobile) | **PASSED** — `0` console errors, `0` console warnings; crisp hollow `RB` monogram verified across all surfaces; above-the-fold lead titles verified |

---

## 7. Honest 100-Point Evaluation Rubric

| Dimension | Score | Evidence-Based Justification |
| :--- | :---: | :--- |
| **1. Brand Identity & Cohesion** | **18 / 20** | Bespoke geometric `RB` Monogram & Meridian Crest now unifies Header, Hero, Editor's Colophon, Article End, and Footer with zero anime/generic-template carryover. Deductions (`-2`): secondary pages (`/archives`, `/about`, `/shelf`) inherit global chrome improvements rather than bespoke page-specific plates. |
| **2. Color, Light/Dark & Material Hierarchy** | **19 / 20** | 5-tier limestone/obsidian elevation (`T0`–`T3`) plus alpine-moss & weathered-copper harmony completely eliminated dark-mode dot-matrix noise and flattened cards. Deduction (`-1`): subtle border contrast on recessed T2 right rail in Light mode could be nudged 2% warmer on low-contrast displays. |
| **3. Typography & Editorial Craft** | **18 / 20** | Strong 3-voice hierarchy (`Cormorant Garamond` / `Plus Jakarta Sans` / `JetBrains Mono` tabular figures), crisp unboxed `.cover-meta-bar`, lead-paragraph poise, and refined `h2` meridian rules. Deductions (`-2`): CJK display headings rely on system Songti/Mincho fallbacks to preserve the zero-font-bloat repository constraint. |
| **4. Layout, Above-the-Fold & Responsive Rhythm** | **18 / 20** | Both Featured Showcase headlines now emerge above the fold at `1440×900`; zero horizontal overflow across `320px`–`1440px`; French `/fr/` `993px` nav collision prevented cleanly. Deductions (`-2`): on `390px` mobile viewports, the inherited bottom-right `FloatingGroup` dock slightly overlaps the right edge of the `最近阅读` card when expanded. |
| **5. Engineering Preservation, Accessibility & Performance** | **19 / 20** | Zero deleted modules, zero regressions (`227/227` tests, `22,040` links verified, `knip:strict` clean, 0 console errors), full reduced-motion parity, zero runtime CDN hotlinks, pure inline SVG brand marks (< 1.5 KB). Deduction (`-1`): `SeriesCover.astro` still retains legacy `WaveSvg` to keep `tests/motion/viewport.spec.ts` unchanged until series-cover unification is explicitly scheduled. |
| **Total** | **92 / 100** | Cohesive, publication-grade creative direction backed by real dual-theme token architecture and verified end-to-end across desktop, dark mode, article spreads, and mobile. |

---

## 8. Integration review · 2026-12-19

Sections 1–7 record the original design exploration at `6d07966`. The scores above are the designer’s self-assessment. The following checks apply to the integration pass.

- The RB monogram now introduces a working archive link. Years follow the same site timezone as the archive. The localized total replaces the ambiguous issue number. With no posts, the link is omitted.
- The floating toolbar already started collapsed at 992px and below. Crossing that breakpoint now resets it to the appropriate layout. Resizing within one layout preserves the reader’s choice.
- Article tests now track the horizon seam and the responsive height floor. Series pages keep their wave and the existing motion preference.
- Restored the missing parse5 declaration in bun.lock to match package.json. No dependency versions or article files changed.

### Measured layout changes

The homepage text now determines the minimum space it needs. Only the photograph is positioned behind it. Short desktop screens use a shallower photograph and tighter spacing. Where the compact search bar also appears, the section number sits beside the heading.

| Chromium viewport | Measured element on the default homepage | 6d07966 | Integration |
| --- | --- | ---: | ---: |
| 320 × 568 | Archive line top | 36 px | 72 px |
| 993 × 768 | Lead headline bottom | 858 px | 739 px |
| 1280 × 720 | Lead headline bottom | 777 px | 694 px |
| 1440 × 900 | Lead headline bottom | 855 px | 855 px |

These measurements use the current featured posts and browser fonts. Long translations can still increase the cover height. The smoke test now checks the 320 × 568 navigation clearance, 1280 × 720 headline visibility, localized archive destination and toolbar breakpoint in addition to the previous reader checks.

### Production build checks

- 197 pages, 22,052 internal references, zero missing targets. All 227 Node tests passed. Strict Knip completed with no findings. Biome reported six existing warnings outside the changed files.
- Chromium loaded production files directly through Playwright request routing. Reader smoke passed at 320, 390, 768, 993 and 1440 px. The two targeted cover tests passed in three applicable browser configurations. The desktop simulation of a mobile toolbar was skipped by design.
- Photo credits, scroll cues, categories, tags, table of contents and save controls now expose their visible wording to assistive technology. Six axe-core scans at 390 and 1440 px (light and dark homepages, light getting-started article) found no violations under WCAG 2.0/2.1 A and AA rules. This sample does not establish site-wide compliance.
- Astro check reported no errors or warnings and one existing clipboard deprecation hint.
