# Shirone-personalized

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MPL-2.0](https://img.shields.io/badge/License-MPL--2.0-brightgreen.svg)](./LICENSE)
[![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)](https://astro.build/)
[![shirones 0.1.7](https://img.shields.io/badge/shirones-0.1.7-3DA639)](https://www.npmjs.com/package/shirones)
[![Upstream: Shirone](https://img.shields.io/badge/Upstream-LyraVoid%2FShirone-pink)](https://github.com/LyraVoid/Shirone)

A personalized Material 3 Expressive frontend branch and style playground built on the [`shirones`](https://www.npmjs.com/package/shirones) npm package (`0.1.7`) and [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins). It tracks upstream [`LyraVoid/Shirone`](https://github.com/LyraVoid/Shirone) cleanly via `pnpm up shirones` without forking core theme files, and runs out of the box in self-contained `local` mode with template content.

---

## Key Customizations

- **Package-Mode Layering**: Customizes the theme narrowest-first (`shirones/user/user-config.ts` → `shirones/scripts/` & `shirones/pages/` → minimal overrides under `src/components/` & `src/layouts/`).
- **Material 3 Expressive Styling**: Fixed vibrant theme hue (`hue = 85`), centered top app bar, dual sidebar layout, rainbow profile bio, and expanded visitor display settings.
- **Mixed Timeline Feed**: Replaces the homepage and `/moments` routes with a unified chronological feed combining long-form posts and micro-moments.
- **Data-Driven Showcase Routes**: Replaces `/games` (pure SSR Steam recently-played snapshots) and `/projects` (build-time repository inventory and showcase).
- **Zero-Burden Plugin Pipeline**: Build-time Markdown AST enhancements (`strip-first-h1`, `dynamic-svg`) plus optional runtime integrations (`what-im-doing`, `mellow-player`) that emit zero extra requests or payloads when unconfigured.

---

## Quick Start

Clone [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins) alongside this repository so the workspace links (`link:../My-Shirone-Plugins/plugins/*`) resolve, then install dependencies and build the linked plugins:

```bash
git clone https://github.com/ArchivalEra/My-Shirone-Plugins.git ../My-Shirone-Plugins
pnpm install
pnpm plugins:build
pnpm dev
```

---

## Commands

```bash
pnpm plugins:build                                       # Build linked @shirone-plugins/* packages
pnpm dev                                                 # Start local dev server (local content mode by default)
pnpm exec astro check                                    # Run Astro + TypeScript diagnostics
pnpm exec biome ci ./src ./shirones/scripts ./shirones/pages # Run Biome lint & format checks
pnpm build                                               # Build static site into dist/
pnpm test                                                # Run Playwright smoke tests
pnpm license:emit                                        # Generate rolling l2.1 third-party license manifest
```

---

## Architecture

- `shirones/config/` & `shirones/user/user-config.ts`: Theme configuration modules and deep-merged style overrides.
- `shirones/scripts/`: Official `shirones` plugins (`markdown.ts` for `strip-first-h1` & `dynamic-svg`; `routes.ts` for `/`, `/moments`, `/games`, and `/projects` route replacements).
- `shirones/pages/` & `shirones/components/`: Custom Astro route pages (`home.astro`, `moments.astro`, `games.astro`, `projects.astro`) and shared UI (`FeedMomentCard.astro`).
- `src/components/` & `src/layouts/`: Minimal path-matched component/layout overrides (`Profile.astro`, `BannerStage.astro`, `Layout.astro`, `DisplaySettings.svelte`, `DeviceCard.svelte`, `MomentCard.svelte`, `ProjectCard.svelte`, `ProjectSection.svelte`, `UmamiRuntime.astro`).
- `src/content.config.ts`: Content collection schemas imported from `shirones/collections`.
- `astro.config.mjs`: Astro integrations wiring `shirones()`, `mellowPlayer()`, and optional `whatImDoing()`.
- `scripts/`: Maintenance and build helpers for sibling plugins (`plugins/`), external content sync (`content/`), anime tracking (`anime/`), and license manifests (`license/`).

---

## External Content & Optional Integrations

- **Content Sync (`local` vs external)**: Leaving `.env` unset runs the site in self-contained `local` mode using `shirones/content/` and `shirones/config/data/`. To pull posts and configs from an external content repository, copy [`.env.example`](./.env.example) to `.env` and set `CONTENT_DIR` or `CONTENT_REPO_URL`.
- **Activity Capsule (`what-im-doing`)**: Enabled only when `WHAT_IM_DOING_ENDPOINT` is configured in the environment.
- **Media Player (`mellow-player`)**: Uses `/vendor/mellow-player.js` (or `MELLOW_ENGINE_URL`) when available and falls back cleanly to the native `<video>` surface.

---

## Credits & License

- Repository license: [MPL-2.0](./LICENSE) (third-party MIT, OFL-1.1, and CC-BY-4.0 notices preserved in [`public/THIRD_PARTY_LICENSES.txt`](./public/THIRD_PARTY_LICENSES.txt); rolling `l2.1` manifest generated via `pnpm license:emit`).
- Upstream theme: [LyraVoid/Shirone](https://github.com/LyraVoid/Shirone) (`shirones` on npm, MIT)
- Companion plugins: [ArchivalEra/My-Shirone-Plugins](https://github.com/ArchivalEra/My-Shirone-Plugins) (MIT)
