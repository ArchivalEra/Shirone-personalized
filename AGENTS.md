# Agent Instructions for Shirone-personalized (Package Mode)

## Summary

`Shirone-personalized` runs the [Shirone](https://github.com/LyraVoid/Shirone) blog theme via the `shirones` npm package, paired with external content (`ArchivalEra/isui.ren-Blog`) and sibling plugins (`ArchivalEra/My-Shirone-Plugins`).

## Layout

- `shirones/config/` — base theme TypeScript config modules reading compiled YAML overrides from `shirones/user/user-config.ts`.
- `shirones/config/data/` — materialized data modules (`friends.ts`, `projects.ts`, `skills.ts`, `games.ts`, etc.).
- `shirones/content/` — materialized posts, moments, spec, and series collections.
- `shirones/scripts/` — official Shirone plugin scripts (`api.markdown.*`, `api.routes.*`, `api.icons.scan`).
- `shirones/pages/` & `shirones/components/` — route replacements registered via `api.routes.replace(...)`.
- `src/components/` & `src/layouts/` — minimal mirrored theme component/layout overrides.
- `src/content.config.ts` — collection wiring using schemas imported from `shirones/collections`.

## Rules

- Do not fork upstream theme core files back into `src/`; customize via `shirones/scripts/`, `shirones/pages/`, or narrow component overrides.
- Run `pnpm plugins:build`, `pnpm content:sync`, `pnpm exec astro check`, and `pnpm build` before committing changes.
- Einfacht ledger & gate configuration lives in `knobs.json`, `ANCHORS.json`, `secrets.json`, `PRINCIPLES.md`, `STATE.md`, and `reflect-local/`.
