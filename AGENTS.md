# Agent Instructions for Shirone-personalized

## Package-Mode Customization & Upstream Upgrades

- Track upstream `LyraVoid/Shirone` via `pnpm up shirones` — **never** `git merge upstream/main` or copy core theme files from `node_modules/shirones` back into `src/`.
- Layer customizations narrowest-first: `shirones/user/user-config.ts` (theme/feature config overrides) → `shirones/scripts/` & `shirones/pages/` (official plugin/route APIs) → `src/components/` & `src/layouts/` (minimal path-matched mirrors only when plugin hooks cannot reach).
- `shirones/config/data/` holds `games.recent.json`, `games.steam.json`, and `repo-exclusions.txt` read via `import.meta.glob` in `shirones/pages/`, not by `shirones` core — ignore `[overrides] ... match no module` build warnings for those files.

## Sibling Plugins & Local Traps

- `@shirone-plugins/*` links to `../My-Shirone-Plugins/plugins/*`. After editing sibling plugins or on a fresh checkout, run `pnpm plugins:build` before `astro check` or `pnpm build`.
- `pnpm build` executes `scripts/content/sync.mjs` first; keep `.env` free of `CONTENT_DIR` to stay in self-contained `local` mode (setting `CONTENT_DIR` overwrites `shirones/content/` and `shirones/user/user-config.ts`).
- `playwright.config.ts` starts `astro dev`, which fails remote Fontsource fetches under proxy/offline shells; run `tests/smoke.spec.ts` against `pnpm exec astro preview --host` with `NO_PROXY=localhost,127.0.0.1` instead.

## Einfacht Governance & Verification

- Truth sources: [`STATE.md`](STATE.md) + [`FACTS.json`](FACTS.json) (`reflect-local/measure_site.py`), [`PRINCIPLES.md`](PRINCIPLES.md), [`questions/`](questions/), and [`HISTORY/`](HISTORY/) (unscanned changelog folder).
- `AGENTS.md` is on `REFLECT_DOCS` (`knobs.json`): avoid bare numbers and retired filenames; do not hand-edit `STATE.md` or `FACTS.json` (on legitimate structural count changes, run `python3 zreflect/facts.py --accept-changes=<key> && python3 zreflect/facts.py --render-doc`).
- `zreflect/`, `knobs.json`, `ANCHORS.json`, `secrets.json`, `PRINCIPLES.md`, and `reflect-local/` are sealed (`trust.py`); do not edit them unless explicitly changing governance.
- Verify before commit: `pnpm plugins:build && pnpm exec astro check && pnpm exec biome ci ./src ./shirones/scripts ./shirones/pages && pnpm build && python3 zreflect/registry.py --run commit`.
