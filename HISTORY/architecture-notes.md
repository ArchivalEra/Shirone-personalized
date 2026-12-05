# HISTORY · Architecture Notes (`Shirone-personalized`)

> Historical architectural decisions, incident postmortems, and retired mechanisms migrated from `maintaince.md`.
> Current package-mode layout and commands live in `AGENTS.md`; measured live state lives in `STATE.md`.

## Retired Theme-Fork Architecture (`v1` / Pre-2026-12)

- Prior to the `shirones@0.1.7` npm package-mode rebuild (`2026-12-05`), `Shirone-personalized` forked the full upstream `LyraVoid/Shirone` source tree and maintained a dual standalone-site vs package-bridge (`src/integration/`) contract, an atomic component manifest (`src/components/atoms/manifest.json`), `src/plugins/markdown/manifest.json`, and 10-locale duplicated i18n tables (`pnpm check:manifest`).
- Switching directly to `shirones@0.1.7` retired the forked `src/components/atoms/` library, `src/integration/`, forked theme pages, `mail/` cross-repo inbox, and standalone upstream docs/skills. Customizations now sit only in `shirones/scripts/` (`api.markdown.*`, `api.routes.*`, `api.icons.scan`), `shirones/pages/`, `shirones/components/`, and narrow component/layout overrides in `src/`.

## Retired `maintaince.md` Pre-Push Gate

- From `2026-09-16` through `2026-12-05`, `.githooks/pre-push` rejected pushes unless `maintaince.md` changed in the pushed commit range.
- Under Einfacht v33 (`REFLECT_HISTORY_MODE=folder`), chronological maintenance logs and historical incident records belong in `HISTORY/`, live metrics belong in `STATE.md`, hard rules belong in `PRINCIPLES.md`, and open/resolved investigations belong in `questions/`. `.githooks/pre-push` now enforces Einfacht (`zreflect/facts.py --check` + `zreflect/registry.py --run commit`) directly, and `REFLECT_RETIRED=maintaince.md` prevents retired citations from returning to living docs.

## Deployment Pipeline & EdgeOne Notes

- **Target slot**: `https://isui.ren/MangoMesa/` (`ArchivalEra/isui.ren-heart@deploy:MangoMesa/`), deployed via `HEART_DEPLOY_KEY` in `.github/workflows/deploy.yml`.
- **Retired `/Blog/` redirect slot (2026-11-15)**: `/Blog/` only ran ~2 days before moving to `/MangoMesa/`; automated redirect HTML generation was retired from `deploy.yml`.
- **EdgeOne CDN rule `rule-3usngannhvqa` (`cdn-oracle.isui.ren`)**:
  - `Access-Control-Allow-Origin: https://isui.ren` and `Access-Control-Expose-Headers: Content-Range, Content-Length` enabled bounded `Range` reads for `Mellow-Player`.
  - Fixed `Access-Control-Allow-Origin` avoids `Vary: Origin` cache fragmentation on EdgeOne while blocking unauthorized browser origins.
  - `CacheKey` sets `FullURLCache: off` and `QueryString.Switch: off` alongside `UpstreamHTTP2: on` and `RangeOriginPull` so SigV4 presigned query strings share one edge cache key.
  - Caveats observed under `tccli`: `eo-cache-status: HIT` does not guarantee complete body bytes in edge cache; upstream 429/503 responses can surface as 206 with truncated body; EdgeOne appends to `X-Forwarded-For` (read the last segment).
- **CI & local Playwright notes**:
  - Node 26 CI workflows (`check-latest: true`) replaced older Node 22 baselines for 2026-10 security patches (`CVE-2026-111497` etc.).
  - `repo-inventory` snapshots must live in their own subdirectory (`shirones/config/data/repo-inventory/`) so `content:sync` pruning preserves them alongside `anime-snapshots/`.
  - Local proxy env vars (`http_proxy` / `https_proxy`) intercept Playwright's loopback probes against `127.0.0.1:4321`; Playwright smoke runs strip proxy vars when testing built previews.
