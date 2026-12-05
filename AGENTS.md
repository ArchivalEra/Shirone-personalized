# Agent Instructions for Shirone-personalized (Package Mode)

## Truth Sources & Routing

- **Measured live state**: [`STATE.md`](STATE.md) and [`FACTS.json`](FACTS.json) (`reflect-local/measure_site.py`).
- **Hard rules**: [`PRINCIPLES.md`](PRINCIPLES.md) (`zreflect/doc.py` + `zreflect/registry.py`).
- **Questions & resolutions**: [`questions/`](questions/).
- **History & retired mechanisms**: [`HISTORY/`](HISTORY/) (`REFLECT_HISTORY_MODE=folder`, unscanned changelog and architectural notes).

## Layout

- `shirones/config/` — base theme TypeScript config modules reading compiled YAML overrides from `shirones/user/user-config.ts`.
- `shirones/config/data/` — materialized data modules (`friends.ts`, `projects.ts`, `skills.ts`, `games.ts`, etc.).
- `shirones/content/` — materialized posts, moments, spec, and series collections.
- `shirones/scripts/` — official Shirone plugin scripts (`api.markdown.*`, `api.routes.*`, `api.icons.scan`).
- `shirones/pages/` & `shirones/components/` — route replacements registered via `api.routes.replace(...)`.
- `src/components/` & `src/layouts/` — minimal mirrored theme component/layout overrides.
- `src/content.config.ts` — collection wiring using schemas imported from `shirones/collections`.

## Rules & Workflow

- Use `pnpm` exclusively (`only-allow pnpm`); external content lives in `CONTENT_DIR` (`ArchivalEra/isui.ren-Blog`) and syncs via `pnpm content:sync` or `pnpm content:watch`.
- Do not fork upstream theme core files back into `src/`; customize via `shirones/scripts/`, `shirones/pages/`, or narrow component overrides.
- Persistent Swup shell components must rebind on `content:replace` / `page:view` and clean up listeners/timers on unmount; pure-SSR paths use `astro-icon`.
- Run `pnpm plugins:build`, `pnpm content:sync`, `pnpm exec astro check`, `pnpm exec biome ci ./src ./shirones/scripts ./shirones/pages`, `pnpm build`, and `python3 zreflect/registry.py --run commit` before committing changes.
- Remotes: `origin` (`ArchivalEra/Shirone-personalized`), `fork` (`ArchivalEra/Shirone`), `upstream` (`LyraVoid/Shirone`). Einfacht configuration lives in `knobs.json`, `ANCHORS.json`, `secrets.json`, `PRINCIPLES.md`, `STATE.md`, `HISTORY/`, `questions/`, and `reflect-local/`.
