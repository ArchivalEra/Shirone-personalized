# HISTORY

Historical maintenance records live in [`maintaince.md`](maintaince.md).

## 2026-12-05 — Package-Mode Rebuild (`shirones@0.1.7`) & Overturned Question `02`

- Rebuilt `Shirone-personalized` from a full upstream theme fork onto the `shirones@0.1.7` npm package (`astro.config.mjs` `integrations: [whatImDoing(), mellowPlayer(), shirones()]`), preserving external content sync from `ArchivalEra/isui.ren-Blog` and sibling plugins from `ArchivalEra/My-Shirone-Plugins`.
- Retired cross-repo `mail/` (`mail/` directory and `scripts/mail-read.py`) and removed Bahnhof UI customizations merged into `isui.ren-heart`.
- **Overturned Premise (`questions/02-atoms-unlanded-majority.md`)**: Question `02` assumed `Shirone-personalized` directly owned and maintained 65 forked atomic components and `src/components/atoms/manifest.json`. Switching `Shirone-personalized` cleanly onto `shirones@0.1.7` removes the forked atomic library from this repository, retaining only narrow overrides in `src/components/` and `src/layouts/Layout.astro`. Question `02` is therefore settled under its new architectural boundary.
