# Shirone-personalized

A personalized Material 3 Expressive frontend branch and style playground built on the [`shirones`](https://www.npmjs.com/package/shirones) npm package (`v0.1.7`) and [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins), tracking upstream [`LyraVoid/Shirone`](https://github.com/LyraVoid/Shirone) cleanly via package updates.

## Setup

Clone [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins) alongside this repository so the workspace links (`link:../My-Shirone-Plugins/plugins/*`) resolve:

```bash
git clone https://github.com/ArchivalEra/My-Shirone-Plugins.git ../My-Shirone-Plugins
pnpm install
pnpm plugins:build
```

## Commands

```bash
pnpm plugins:build    # Build linked @shirone-plugins/* packages
pnpm dev              # Start local dev server (local content mode by default)
pnpm exec astro check # Run Astro + TypeScript diagnostics
pnpm build            # Build static site into dist/
pnpm test             # Run Playwright smoke tests
```

## Architecture

- `shirones/config/` & `shirones/user/user-config.ts`: Theme configuration and style overrides (fixed vibrant hue, centered top bar, mixed-feed layout, dual sidebar).
- `shirones/scripts/`: Official `shirones` plugins (`strip-first-h1`, `dynamic-svg`, and route replacements for `/`, `/moments`, `/games`, `/projects`).
- `shirones/pages/` & `shirones/components/`: Custom route pages and shared UI (`FeedMomentCard.astro`).
- `src/components/` & `src/layouts/`: Narrow component/layout overrides (`Profile.astro`, `BannerStage.astro`, `Layout.astro`, `DisplaySettings.svelte`, `DeviceCard.svelte`, `MomentCard.svelte`, `UmamiRuntime.astro`, `Icon.svelte`, `ProjectCard.svelte`, `ProjectSection.svelte`).
- `src/content.config.ts`: Collection definitions using `shirones/collections` schemas.

> Optional external content mode: copy `.env.example` to `.env` and set `CONTENT_DIR` or `CONTENT_REPO_URL` if you want `pnpm content:sync` to pull posts from an external content repository. Without `.env`, it runs in self-contained `local` mode.

## Credits & License

- Repository license: [MPL-2.0](LICENSE) (third-party MIT, OFL-1.1, and CC-BY-4.0 notices preserved in [`public/THIRD_PARTY_LICENSES.txt`](public/THIRD_PARTY_LICENSES.txt); rolling `l2.1` manifest generated via `pnpm license:emit`).
- Upstream theme: [LyraVoid/Shirone](https://github.com/LyraVoid/Shirone) (`shirones` on npm, MIT)
- Plugins: [ArchivalEra/My-Shirone-Plugins](https://github.com/ArchivalEra/My-Shirone-Plugins) (MIT)
