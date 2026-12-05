# Shirone-personalized (`isui.ren/MangoMesa`)

Personal blog deployment repository powered by the [`shirones`](https://www.npmjs.com/package/shirones) npm package (`v0.1.7`), external content repository (`ArchivalEra/isui.ren-Blog`), and workspace plugins (`ArchivalEra/My-Shirone-Plugins`).

## Commands

```bash
pnpm plugins:build    # Build linked @shirone-plugins/* packages
pnpm content:sync     # Materialize isui.ren-Blog content/data/assets and type-check config/*.yaml
pnpm dev              # Start local dev server
pnpm exec astro check # Run Astro + TypeScript diagnostics
pnpm build            # Build static site into dist/
pnpm test             # Run Playwright smoke tests
```

## Architecture

- `shirones/config/`: Theme config modules consuming typed YAML overrides generated in `shirones/user/user-config.ts`.
- `shirones/scripts/`: Official `shirones` plugins (`strip-first-h1`, `dynamic-svg`, and route replacements for `/`, `/moments`, `/games`, `/projects`).
- `shirones/pages/` & `shirones/components/`: Custom route pages and shared UI (`FeedMomentCard.astro`).
- `src/components/` & `src/layouts/`: Minimal mirrored overrides (`Profile.astro`, `BannerStage.astro`, `Layout.astro`, `DisplaySettings.svelte`, `DeviceCard.svelte`, `MomentCard.svelte`, `UmamiRuntime.astro`, `Icon.svelte`, `ProjectCard.svelte`, `ProjectSection.svelte`).
- `src/content.config.ts`: Collection definitions using `shirones/collections` schemas.
