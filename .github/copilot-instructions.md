# GitHub Copilot Repository Instructions

Before changing this repository, read:

- [AGENTS.md](../AGENTS.md) — canonical repository-wide coding and agent rules.
- [docs/PRODUCT-SCOPE.md](../docs/PRODUCT-SCOPE.md) — approved requirements, confirmed removals, and pending product decisions.
- [docs/PROJECT-STATUS.md](../docs/PROJECT-STATUS.md) — implementation status, verification evidence, and handoff protocol.
- For Round 02, follow the [execution plan](../docs/ROUND-02.md) before implementing changes and update it at handoff.

Treat these files as the single source of truth. Do not infer current features from historical screenshots, upstream changelog entries, or removed code. Preserve existing modules and behavior unless the maintainer explicitly approves a change. Distinguish confirmed removals from pending decisions; never implement a pending item or remove an existing capability without approval. For Markdown content schema, paths, locale mirrors, syntax, and validation, also read [`docs/muse/README.md`](../docs/muse/README.md) and the relevant linked specifications. MuseAI is the sole authoring agent; do not recreate a Blog Writer Skill or site-side writing tools.

For UI work, follow the visual requirements in `AGENTS.md`: preserve modules, improve purposeful editorial composition and detail, and validate responsive layouts, both themes, keyboard access, and reduced-motion behavior. For any frontend / homepage / visual-design task, also read and follow [`docs/FRONTEND-DESIGN-PROMPT.md`](../docs/FRONTEND-DESIGN-PROMPT.md), which defines the actual homepage modules, implementation workflow, and definition of done. Read [`docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md`](../docs/design/EDITORIAL-REFERENCE-AND-ADAPTATION.md) and [`docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md`](../docs/design/INTERFACE-DESIGN-REFERENCE-EXPANSION.md) as well. The expanded guide covers premium product interfaces, creative portfolios, experimental publications, photography-led storytelling, and open-source component systems. For cover and image work, read [`docs/media/COVER-GALLERY.md`](../docs/media/COVER-GALLERY.md) and [`docs/overview/13-cover-gallery.md`](../docs/overview/13-cover-gallery.md). No anime, manga, 2D character art, kawaii visuals, or sakura-petal animation.
