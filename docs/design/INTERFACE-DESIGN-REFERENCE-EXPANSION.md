# Rocky Blog — Expanded Interface Design Research & Visual Direction

> Research snapshot: 2026-11-28. This guide broadens the reference field beyond blog themes. It is the current visual-art-direction brief for the next Rocky Blog redesign. The earlier Editorial Reference & Adaptation Guide remains useful for publishing and reading ergonomics, but this guide supersedes its Sakura-first visual language.

## 1. Updated visual identity

**Cinematic Editorial × Landscape Photography × Contemporary Interface Craft × Tactile Materials**

Rocky Blog should feel like a carefully art-directed digital publication with the visual confidence of a contemporary creative studio, the clarity of a premium software interface, and the emotional atmosphere of landscape photography.

The design is no longer constrained to familiar blog-template conventions. Treat the site as a designed digital environment: part independent publication, part visual archive, part technical notebook, part personal studio.

Core qualities:

- Image-led art direction with authentic landscape, architecture, nature, travel, material, and documentary photography.
- Strong editorial typography: expressive display faces, disciplined body type, variable scale, restrained mono metadata, and meaningful typographic contrast.
- Rich spatial composition: asymmetric grids, layered canvases, editorial indexes, overlapping image fields, split screens, vertical rails, object-like cards, and carefully composed negative space.
- Tactile visual surfaces: paper grain, linen, limestone, brushed metal, dark ink, translucent film, mineral textures, and subtle print registration details.
- Contemporary interaction craft: smooth but purposeful transitions, refined hover/focus states, scroll-linked storytelling when useful, draggable or expandable indexes where accessible, and meaningful movement between content states.
- A coherent, recognizable Rocky identity rather than a clone of any one benchmark.

### Palette direction

Move beyond the previous Sakura-pink / celestial-blue visual dependence. Begin from the existing theme tokens, but evaluate a more expansive material palette:

- Chalk, warm limestone, parchment, sand, and bone for light surfaces.
- Graphite, ink, charcoal, and blue-black for dark surfaces.
- Moss, forest, deep teal, ocean blue, slate, and mineral green as environmental tones.
- Weathered copper, oxidized bronze, muted rust, and restrained brass as occasional accents.
- Existing rose tones may remain as a small signature accent, not the dominant identity.

Use accessible contrast and a limited semantic palette. Do not introduce a different arbitrary palette in every component.

### Explicit exclusions

No anime, manga, chibi, kawaii, character illustration, anime eyes, pastel anime scenery, cartoon mascots, manga panel framing, game-character artwork, or other anime / 2D visual language.

Do not replace anime art with generic AI-looking fantasy landscapes. Prefer real photographs with traceable authorship and licensing. Abstract vector textures may be used as temporary fallbacks, but they must be clearly understood as placeholders, not photographs.

## 2. Broader design references — not limited to blogs

### Readymag Websites of the Year 2026
Source: https://readymag.com/websites-of-the-year/

Study its shortlisted portfolios, editorial experiments, archives, and independent digital publications.

Patterns worth adapting:

- Asymmetric, image-forward project grids that create rhythm without becoming chaotic.
- A homepage that works as a designed index rather than a stack of identical sections.
- Archive metaphors such as a physical bookshelf, catalogue, exhibition wall, or visual collection.
- Thin rules, numbered navigation, margin notes, and typographic structure that give a page personality without decorative clutter.
- Different project / content groups can have distinct visual treatments while still sharing one system.
- Scroll and hover interactions should reveal information or create spatial continuity, not merely add motion.

Rocky adaptation: let Featured, Latest Writing, Series, Topics, and Timeline each have their own composition. Do not force them all into the same card grid.

### Linear — product interface craft
Sources:
- https://linear.app/
- https://linear.app/changelog/2026-03-12-ui-refresh
- https://linear.app/now/behind-the-latest-design-refresh

Study:

- Consistent and predictable header, navigation, and control placement.
- Clear scan hierarchy between primary work area and secondary navigation.
- Subtle icon sizing, alignment, muted sidebars, and controlled contrast.
- Dense information can remain calm when spacing, labels, control states, and grouping are consistent.
- Pruning visual inconsistency is as important as adding detail.

Rocky adaptation: apply precision to the reader toolbar, command/search UI, navigation, sidebars, article controls, and collection filters. Keep the editorial pages more expressive than a software dashboard.

### Apple — photography-led product storytelling
Source: https://www.apple.com/

Study the discipline of image selection, large-scale photography, controlled text overlays, macro product details, section pacing, responsive art direction, and the movement from emotional headline to concrete explanation.

Rocky adaptation: use photography as a narrative device, not wallpaper. A hero image should establish a mood and composition; article covers should connect to the subject; image crops and overlays should preserve the focal point and text contrast.

Do not copy Apple's typography, layout, or product-page structure.

### Stripe / Stripe Press — technical clarity and material publishing
Sources:
- https://stripe.com/
- https://press.stripe.com/

Study the balance between a technically credible interface and an editorial publishing surface: precise typography, visual hierarchy, diagram craft, restrained color, publication objects, and thoughtful use of illustrations / textures.

Rocky adaptation: make technical articles feel designed and authoritative, while giving essays, reading notes, and personal writing an appropriately different image and layout treatment.

### The New Yorker — editorial hierarchy
Sources:
- https://www.newyorker.com/
- https://www.newyorker.com/culture/cover-story

Study cover-story hierarchy, strong editorial leads, publication departments, image sequencing, and the relationship between a dominant story and a dependable chronological stream.

Rocky adaptation: Featured and Latest Writing must be visually distinct but semantically connected. Give content sections distinct identities without fragmenting navigation.

### Awwwards / CSS Design Awards — experimental web craft
Sources:
- https://www.awwwards.com/
- https://www.cssdesignawards.com/

Use these galleries to study high-quality creative development, typography, responsive art direction, scroll composition, transitions, and original visual metaphors.

Treat them as inspiration indexes, not a mandate to reproduce every high-motion showcase. Verify accessibility, actual usability, browser support, performance, and licensing before borrowing a technique or asset.

## 3. Open-source interface and interaction references

These repositories are implementation references, not visual templates to copy wholesale.

| Reference | Useful lessons | Rocky adoption |
|---|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Composable, accessible, inspectable component patterns; thoughtful defaults | Improve existing component consistency without replacing the current architecture |
| [Radix Primitives](https://github.com/radix-ui/primitives) | Keyboard behavior, focus management, semantic interaction primitives | Audit dialogs, menus, popovers, tabs, and keyboard states |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | Reusable motion patterns, in-view reveals, text and layout transitions | Borrow only small, purposeful interaction ideas that fit existing Motion usage |
| [Magic UI](https://github.com/magicuidesign/magicui) | Visual experiments, section treatments, grids, and motion examples | Use as a visual idea catalogue; reject effects that are heavy, repetitive, or purely decorative |
| [AstroPaper](https://github.com/satnaing/astro-paper) | Information architecture and reader ergonomics | Preserve strong archive, TOC, tag, and responsive patterns |
| [Astro Cactus](https://github.com/chrismwilliams/astro-theme-cactus) | Text-first reading and restrained content presentation | Keep article reading fast, semantic, and readable |
| [astro-erudite](https://github.com/jktrn/astro-erudite) | Fluid typography and native CSS discipline | Reuse the existing token and CSS architecture |

Licensing is not blanket permission to copy a complete design. Before copying any source code, component, icon, font, photograph, or illustration, inspect its exact license and comply with notices. Prefer original Rocky implementations. Do not add a new library merely because a reference demonstrates an attractive effect.

## 4. Translate principles into Rocky's own visual system

### A. Replace the repeated-card mindset

Not every section needs a card. Use different forms intentionally:

- Featured: one visual lead story with supporting editorial entries.
- Latest Writing: a clear and dependable stream, with varied but consistent row rhythm.
- Series: a publication / issue shelf or a visual sequence.
- Topics: a typographic index, image-backed topic groups, or a visual taxonomy.
- Timeline: a chronological rail with distinct year markers.
- Article page: a reading canvas with carefully controlled width and a separate metadata / navigation layer.
- About: an editorial profile or personal studio page rather than a generic profile card.

### B. Give images an art direction

Use photographs that have:

- A legible focal point and intentional negative space for titles when necessary.
- Strong natural light, layered depth, atmospheric weather, interesting landforms, architectural rhythm, or tactile details.
- Cohesive color and tonal range, not necessarily the same subject matter.
- Crop flexibility across desktop, tablet, and mobile.
- A real source page, creator, and license recorded in the gallery manifest.

Mix panoramic landscapes, close-up natural textures, architecture, coastlines, forests, deserts, mountains, urban scenes, skies, and documentary details. Avoid repeating the same generic mountain photo across every card.

### C. Make interface details intentional

Explore:

- Publication folios and edition markers.
- Vertical section labels and edge navigation.
- Fine rules, hairlines, cut corners, crop marks, and inset borders.
- Caption systems and photo credits.
- Hover states that expose image details or secondary metadata.
- Split layouts and asymmetric content rails.
- Scroll-linked transitions limited to important storytelling moments.
- Tactile paper, stone, grain, and photographic tonal overlays.
- Elegant search / command palette surfaces.
- Section-specific navigation and progress markers.
- Layered image masks, controlled clipping, and editorial numbering.

Do not turn all these ideas on at once. Every detail must improve hierarchy, context, or interaction.

### D. Preserve the reading contract

A striking homepage must not make articles harder to read.

- Keep a comfortable body measure and line-height.
- Preserve title hierarchy, language-specific typography, and code readability.
- Keep focus and selection states visible.
- Use semantic headings and accessible controls.
- Keep mobile navigation and article controls efficient.
- Respect reduced-motion settings.
- Maintain the static-first architecture and avoid shipping large client bundles for decorative effects.

## 5. Photography and licensing rules

The cover gallery is a local asset library, not an external image hotlink service.

Official license references:

- Unsplash License: https://unsplash.com/license
- Pexels License: https://www.pexels.com/license/
- Creative Commons CC0 1.0: https://creativecommons.org/publicdomain/zero/1.0/

Each individual photo still needs a source-page check. The gallery must retain the photographer, source page, provider, exact license URL, download URL, and verification date. Do not treat a search result, a CDN URL, a Pinterest post, or an uncredited repost as proof of rights.

Prefer Unsplash, Pexels, and Wikimedia Commons images explicitly released under CC0 1.0. Do not add NonCommercial, NoDerivatives, unclear, or unknown licenses. Avoid recognizable people, brands, trademarks, copyrighted artwork, or other third-party rights issues.

See [Cover Gallery & Image Licensing](../media/COVER-GALLERY.md) for the import and validation workflow.

## 6. Design review checklist

Before calling a visual redesign complete:

1. The interface looks unmistakably like Rocky Blog, not a copied template.
2. The first viewport has a clear visual anchor and a confident editorial hierarchy.
3. Each homepage section has an intentional composition, not an identical card treatment.
4. Photographs are relevant, real, art-directed, and rights-verified.
5. The article reader remains comfortable for long-form Chinese, English, Japanese, and French.
6. Header, sidebar, mobile drawer, search, dialogs, and controls share one coherent system.
7. Light and dark themes both have deliberate surface and image treatment.
8. Keyboard, focus, reduced-motion, and touch behavior work.
9. No anime, manga, kawaii, chibi, cartoon, or character-art direction remains.
10. The design is responsive without horizontal overflow or text/image collisions.
11. Performance stays within the current static-first architecture; no heavy dependency or hydration is added without evidence.
12. Real source data is used. Do not invent activity, popularity, readership, testimonials, or article metadata.

## 7. Expanded references beyond blog templates (2026-11-29)

The reference field should stay broad. Use award galleries as discovery indexes for original visual systems, then inspect the actual live sites and implementation details. The point is to study hierarchy, composition, motion, image direction, and interaction—not to imitate a winner's finished page.

### Award-winning and experimental digital experiences

| Reference index / example | What to study | Rocky translation |
|---|---|---|
| [The Webby Awards — Best Visual Design & Function, 2026](https://www.webbyawards.com/winners/2026/websites-and-mobile-sites/features-design/best-visual-design-function/) | Visual design working together with function, not decorative spectacle. The 2026 category recognizes work including FOLLOW.ART and the Affinity Studio Website. | Make every visual flourish reinforce discovery, reading, or navigation. Study image-led browsing, typography, and interaction feedback. |
| [CSS Design Awards](https://www.cssdesignawards.com/) and [2025 WOTY coverage](https://www.cssdesignawards.com/website-of-the-year/) | Original art direction, visual craft, animation restraint, and coherent brand expression. The 2025 awards coverage discusses Dropbox Brand, The Symphony of Vines by Unseen Studio, and Bruno Simon's portfolio. | Explore editorial storytelling, art-directed transitions, spatial navigation, and distinctive section compositions without turning the blog into a WebGL experiment. |
| [Awwwards](https://www.awwwards.com/) | High-craft interaction, typography, creative direction, responsive layouts, and experimental navigation. | Borrow one or two high-value interaction patterns per page; test performance and accessibility before adopting them. |
| [Readymag Websites of the Year](https://readymag.com/websites-of-the-year/) | Independent publication design, image archives, portfolio indexes, expressive grids, and typographic experimentation. | Treat the homepage as an editorial index with distinct module compositions rather than a stack of identical cards. |
| [Framer Showcase](https://www.framer.com/marketplace/) | Modern portfolio and studio-site compositions, responsive art direction, motion transitions, and polished landing-page systems. | Study layout pacing and image composition; rebuild the ideas in existing Astro components and CSS tokens. Do not migrate to Framer. |

### Creative studios and portfolio craft

- [Unseen Studio](https://unseen.co/) — study restrained but confident art direction, typography, visual pacing, and transitions that make the work itself legible.
- [Bruno Simon](https://bruno-simon.com/) — study spatial metaphors and playful navigation as an extreme reference only. Extract the idea of a memorable interaction; do not reproduce a 3D driving portfolio or ship heavy WebGL as a blog default.
- [Rive](https://rive.app/) — study stateful, responsive motion graphics and the relationship between input and visual state. Prefer CSS / existing Motion where the effect can be achieved without adding a runtime dependency.
- [The New Yorker](https://www.newyorker.com/) and [Stripe Press](https://press.stripe.com/) remain editorial counterpoints: use strong story hierarchy, publication rhythm, and tactile print-inspired detail to balance experimental references.

### Open-source UI and motion repositories

These are code-pattern references, not mandates to install dependencies:

| Repository | Useful patterns | Constraints for Rocky |
|---|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Inspectable composable components and design-token integration. | Reuse current primitives; don't replace the component system wholesale. |
| [Radix Primitives](https://github.com/radix-ui/primitives) | Keyboard interactions, focus management, menus, dialogs, and accessibility contracts. | Audit current controls before adding a new primitive or dependency. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Visual effects, animated text, backgrounds, and component-level interaction experiments. | Treat as an idea catalogue; reject particle overload, gratuitous motion, and client hydration for decoration. |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | Small reusable motion patterns and layout transitions. | Translate only into existing Motion / CSS. Keep reduced-motion behavior and route cleanup. |
| [Magic UI](https://github.com/magicuidesign/magicui) | Landing-page treatments, visual accents, and polished interaction demos. | Avoid identical effect-driven sections or a new package for one small detail. |
| [Aceternity UI](https://github.com/aceternity/ui) | Layered visual treatments, image-led sections, and interaction ideas. | Simplify heavily; avoid over-glossy gradients, animated backgrounds, and copy-paste components. |

Do not introduce another UI or animation library solely because a reference demonstrates an attractive effect. Inspect license, bundle size, hydration, accessibility, and maintenance cost before any dependency change. Prefer an original implementation using the current Astro / React / Tailwind / Motion stack.

### Reference-to-implementation method

For each chosen reference, document four things before coding:

1. The concrete pattern being borrowed (for example: asymmetric archive index, tactile image frame, or contextual hover reveal).
2. The user problem it solves on Rocky (discovery, reading orientation, hierarchy, or page identity).
3. The existing component and design token that should own it.
4. The desktop, mobile, light / dark, keyboard, reduced-motion, and performance checks needed to accept it.

Use no more than two strong reference ideas in a single homepage module at once. The resulting page should feel richly art-directed, not like a gallery of unrelated demos.


## 8. Research refresh — 2026-12-08

The reference field should be refreshed from current live work before each major design pass. Award indexes are discovery tools, not objective proof that every awarded technique belongs on an editorial reading site.

### Current award and discovery indexes

| Reference | What to inspect | Rocky adaptation |
|---|---|---|
| [Awwwards / FWA / CSS Design Awards trend archive — EXHIBITA](https://awards.exhibita.design/) | Recent winners, guided narrative sequences, cinematic image direction, tactile film texture, kinetic typography, restraint, and navigation patterns. The index is updated 8 December 2026 and tracks hundreds of award-winning sites. | Choose one meaningful visual/storytelling gesture for a module; avoid copying a full motion showcase or adding decorative animation to every section. |
| [Website Design Awards — December 2026](https://websitedesignawards.com/archive/2026/12) | Current winners across product, editorial, portfolio, cultural, developer, and experimental categories. Compare Design, Innovation, Usability, and Accessibility rather than studying appearance alone. | Find ideas for editorial discovery, reading navigation, archive interfaces, and accessible responsive compositions. |
| [CSS Design Awards](https://cssdesignawards.com/) | Daily award pages and jury commentary, including visual material, UI, UX, and innovation evaluations. | Study the real implementation and content hierarchy behind a strong first impression, not just screenshot aesthetics. |
| [Sqrap — open design inspiration catalogue](https://github.com/jaequery/sqrap) · [live catalogue](https://www.sqrap.com/) | Real websites, captured desktop/mobile screens, page patterns, industry, style, color, and section-level examples. Its public `/designs.md` catalogue is useful for agents. | Use it to compare real patterns for magazine fronts, photography archives, navigation, profiles, topic indexes, and article layouts. Do not install Sqrap or copy its screenshots/assets into Rocky. |
| [Memorables — Best Websites of 2026](https://memorables.com/) | Strong websites whose concept is organized around a clear interaction or storytelling sequence. | Look for one strong concept per page and make sure it improves content discovery rather than distracting from articles. |

### How to use 2026 references without making Rocky a trend collage

The latest design indexes surface several useful hypotheses: guided sequences can give long pages a clearer narrative; film texture and kinetic typography can add identity; restrained palettes and one unfamiliar interaction can make a page memorable. These techniques are not automatically suitable for Rocky. Evaluate each one against reading comfort, content density, accessibility, mobile behavior, and build/runtime cost.

For each candidate pattern, record:

1. The original live-site URL and the exact page / section inspected.
2. Its design principle (composition, hierarchy, transitions, image treatment, interaction, or surface).
3. The specific Rocky page or component where it solves a real problem.
4. The smallest implementation that achieves the benefit using existing Astro / React / CSS / Motion primitives.
5. The verification method across desktop, mobile, light/dark, keyboard, and reduced-motion states.

Never turn the homepage into a collage of award-showcase effects. Prefer a coherent visual narrative that combines editorial authority, photography, precise product-interface craft, and tactile detail. No anime, manga, kawaii, character art, anime-style scenery, or continuous particle decoration.
 

### Specific cross-industry studies for Rocky's next redesign

The December 8, 2026 Website Design Awards index reported 804 winners, including 170 Editorial-category sites and 159 entries tagged with an editorial visual style. Use category filters to find publishing, reading, archive, photography, and typography patterns rather than taking inspiration from the newest campaign site alone.

| Live reference | What is worth studying | What Rocky should adapt |
|---|---|---|
| [Gabriel Daniels Lifestyle — Editorial winner](https://websitedesignawards.com/site/gabriel-daniels-lifestyle) | Dark moss / olive atmosphere, expressive serif paired with precise uppercase coordinates, restrained ambient controls, careful editorial pacing. The jury also noted that some secondary captions approach low contrast. | A more memorable article / archive mood, forest-toned surfaces and data-like micro labels; preserve readable contrast and don't introduce ambient sound as a feature. |
| [The Hour Atlas — Experimental winner](https://websitedesignawards.com/site/page6-maikl-agency) | A time-of-day dial, changing background luminance, serif + utility labels, a lightweight data model, and explicit reduced-motion handling. | Small purposeful timeline / archive navigation, color-aware overlays, and information graphics that remain fast and accessible; don't copy the solar calculator. |
| [NOTREAL — Agency winner](https://websitedesignawards.com/site/notreal) | Oversized Swiss-style typography, high-contrast hierarchy, confident copy tone, and restraint instead of generic gradients. | Stronger typographic scale, section titles, and negative-space tension; don't imitate the intentionally image-free hero when Rocky needs photography to carry its identity. |
| [The New Yorker](https://www.newyorker.com/) / [Stripe Press](https://press.stripe.com/) | Distinct editorial departments, strong lead-story hierarchy, photographic sequencing, archive authority, and print-like tactility. | Give Featured, Latest, Series, Topics, and Timeline their own visual roles while preserving a unified visual system. |
| [Sqrap public design catalogue](https://www.sqrap.com/designs.md) | Public Markdown catalogue with real-site descriptions, desktop/mobile captures, palettes, and page sections in order. | Ask an agent to inspect several relevant *real pages* (magazine front, editorial archive, photography collection, portfolio, product UI), then document the exact pattern and source URL before coding. The public catalogue is a research tool, not a production dependency. |

### Open-source component and interaction references — licence-aware

Use these repositories to inspect implementation patterns, not as a reason to replace Rocky's component architecture:

| Repository / library | Patterns to inspect | Adoption rule |
|---|---|---|
| [shadcn/ui](https://github.com/shadcn-ui/ui) + [Radix Primitives](https://github.com/radix-ui/primitives) | Composable primitives, keyboard support, focus behavior, semantic interaction contracts. | Keep existing primitives where they work; don't migrate the UI wholesale. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Distinctive text treatments, cursor responses, image reveals, background experiments, modular animations. | Check its current MIT + Commons Clause terms and each component's dependencies; avoid OGL / Three.js effects unless essential. |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | Small motion patterns, list transitions, reveal choreography, layout changes. | The repository is MIT; translate only patterns that fit the existing Motion / CSS stack and reduced-motion behavior. |
| [Magic UI](https://github.com/magicuidesign/magicui) | Hero treatments, editorial motion accents, display details, progress and text patterns. | The free component library is MIT according to its current upstream listing; confirm license and dependencies for the exact component before reuse. |
| [Animate UI](https://github.com/imskyleen/animate-ui) | Animated interface primitives over Radix / Base UI / React Aria, touch and stateful controls. | The current comparison lists MIT with Commons Clause; verify upstream LICENSE and include only if it solves a real interaction problem. |
| [21st.dev](https://21st.dev/) / [Uiverse](https://uiverse.io/) | Component discovery, alternative visual treatments, micro-interactions, interaction states. | Discovery only. Verify each individual author's license, accessibility, responsive behavior, and dependencies; do not paste unreviewed snippets into production. |

A current third-party comparison of animated component libraries records materially different licences and motion implementations across React Bits, Motion Primitives, Magic UI, and Animate UI. This is a warning against treating “open source” as one blanket permission. Before importing any component, check its exact upstream license, transitive packages, bundle cost, client hydration, keyboard support, touch behavior, and `prefers-reduced-motion` handling. Prefer to re-implement a tiny pattern using Rocky's existing Astro / React / Tailwind / Motion code.

**Reference study deliverable:** Before a substantial visual redesign, AI Studio should provide a compact reference matrix containing at least 8 references across award-winning sites, editorial publications, creative studios, product interfaces, photographic archives, and open-source component repositories. For each reference, record the actual page inspected, screenshot/section, one principle to borrow, the corresponding Rocky component, and what must explicitly *not* be copied. Then implement a coherent system rather than a collage of effects.
