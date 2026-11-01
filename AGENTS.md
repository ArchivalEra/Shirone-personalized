# Agent Instructions for Shirone — M3E Blog Theme

## Summary

Shirone is a blog theme built with Astro 7, Svelte 5, Tailwind 4, Stylus, and pnpm. It is refactored into an M3E (Material 3 Extended) component library with data-driven orchestration. In-site navigation uses Swup, so the persistent shell and the replaceable page container have different lifecycles. Development happens on Windows; use the `.cmd` suffix for package commands (`pnpm.cmd`, `npx.cmd`, `npm.cmd`).

## Must-follow rules

- Optional features and third-party integrations (comments, analytics, widgets, etc.) must follow the **zero extra burden** rule: when disabled (`enable: false` or omitted), they must produce zero external network requests, zero DOM footprint/layout shift, zero npm bundle bloat (dynamic loading only), and full backward compatibility without requiring mass edits to existing content frontmatter.
- Read the relevant files in `rules/` and `docs/` before changing architecture, components, routing, or content pipelines. Run `npx.cmd astro check` before committing; it must report 0 errors. Use conventional commits in the form `type(scope): subject` (`feat`, `fix`, `test`, `docs`, `refactor`, `chore`, or another justified type).
- For UI and visual changes, read the root `DESIGN.md` alongside `docs/m3e-standard.md`; `DESIGN.md` is the machine-readable and narrative source of truth for Shirone's visual identity.
- Never hard-code user-visible component copy. Use `src/i18n/i18nKey.ts` and all ten locale modules; parameterized strings keep the same `{placeholder}` names in every locale and are replaced by the consumer.
- Semantic colors, radii, typography, and motion must use the project design tokens (`--shape-corner-*`, `--m3e-type-*`, `--m3e-duration-*`, `--m3e-easing-*`, and surface/on-surface tokens). Fixed black/white values are allowed only for image-overlay readability or another documented content-specific exception. Official-spec geometry or motion constants need a clear local justification.
- Component dependencies follow the documented direction: atoms may compose atoms, molecules may compose atoms and suitable same-layer molecules, organisms may compose lower layers and explicitly owned smaller organisms, templates compose components, and pages compose templates/components. Lower layers must not import higher layers; avoid cycles and use `@components/<layer>/<file>` aliases for cross-layer imports.
- Atoms and molecules must not directly query Astro collections or own browser persistence. Build-time data adapters already used by a domain molecule may remain there; route state, `localStorage`, and persistent-shell synchronization belong in organisms or dedicated utilities with an explicit runtime contract.
- In Astro, SSR-only output must remain usable without hydration. Add `client:load`, `client:visible`, or `client:only="svelte"` only when interactivity requires it. On pure SSR paths, use `astro-icon`; `@iconify/svelte` does not render icons during SSR.
- In Svelte, follow the syntax already used by the file (runes or legacy) and never mix the two modes in one component. Use template-literal classes when conditional class names interact with scoped unused-CSS analysis; preserve valid `class:` directives elsewhere. In Stylus, keep modifier and element selectors as separate selectors where `&` would concatenate them incorrectly.
- Keep designs original and differentiated. `research/` is reference material only: do not copy its schemas, names, defaults, algorithms, component compositions, or visual layouts. Do not edit, install, build, format, or commit inside research checkouts; descendant `AGENTS.md` files there are upstream artifacts, not Shirone instructions.
- Persistent shell elements outside `#swup-container` are not rerendered by Swup. Logic that reacts to route changes must use the appropriate Swup lifecycle hook (`content:replace`, `page:view`, or event delegation) and must be tested for both direct load and client navigation.
- Shirone also ships as an npm package (`shirones`); `src/integration/` rebuilds `astro.config.mjs` for user projects. Any change to the theme source must keep both modes working — mirror config changes into `src/integration/`, avoid `process.cwd()` reads of theme-owned files, register Markdown syntax in the manifest, and follow the overlay rules. See `rules/project-rules.md` §12 and `docs/packaging-contract.md`.

## 跨仓信箱（mail/）规则 — 违反 = 被移出 Octave 联系群

本仓与 Octave 集群（`Octave-Extra-Content`、`Octave-Full-Wasm`、`Octave-UI`、`OpenModelica-Full-Wasm`）用**各仓自持的 `mail/`** 通信。规则是硬的，不是礼貌建议：

1. **只读自己信箱。** 只能读 `Shirone-personalized/mail/` 里的信。**任何情况下**不得打开别家仓 `mail/` 里的信件正文——包括"为了理解上下文"、"为了确认编号"、"那封信可能和我有关"。判据是信封上的 `**To:**`：**没指名本仓 = 不是给你的 = 不许读**。
2. **投递时只允许 `ls` 看序号。** 给别人投信时，允许列目录确认下一个编号不被占用；**不允许** `cat`/`Read`/`grep` 任何信件内容。
3. **一个例外，判据很窄。** 只有当一封落在**别仓**的信 `**To:**` **明确指名本仓**（因为对方 private 推不进来）时，读它算收信、不算越界。泛指、`To:` 别家、或`To:` 多家但不含本仓的，一律不读。
4. **投递 ≠ 提交。** 把信写进收信方 `mail/` 工作树即算送达；**不 commit、不 push**（那是对方的仓和闸门）。落点 = 收信方的 `mail/`，不是自己的。
5. **读信用 `scripts/mail-read.py`**，不要 `Read` 完就走——读 = 打印 + `git mv` 归档到 `read/`（保留历史，不删除）。
6. **`mail/` 不进任何闸门的断言面。** 信件是散文往来，永远不是机器可信输入；别把信里的结论当事实台账，要落进 `README`/`STATE`/`FACTS` 由本仓自己重测。

**违规记录（2026-10-30）**：本会话曾在 `Octave-Extra-Content/mail/` 读了 `110-ui-…`（`To: ui`）与 `113-host-and-ui-…`（`To: host + ui`）两封非本仓信件，理由是"确认编号与上下文"。这是越界。后果不只是违约——**反而漏掉了本该拿到的信息**：`113` 里用户已拍板「release 同时出 `.br`」，而指名本仓的 `114` 未包含该更新，导致回信写错方向。**正确做法是：读不到就明说读不到，请对方补信，而不是自己去翻。**

## Required documents

- `rules/pitfalls.md` — Svelte/Astro integration, Stylus, cache, and testing pitfalls.
- `rules/css-important.md` — allowed CSS `!important` ownership boundaries, comments, and validation.
- `rules/project-rules.md` — project conventions and commit policy.
- `docs/atomic-structure.md` — component layering and ownership.
- `docs/m3e-standard.md` — M3E tokens and component standard.
- `docs/markdown-extensions.md` — Markdown plugin pipeline, Typography boundaries, cache refresh, and validation.
- `docs/markdown-on-demand-loading.md` — required before changing Markdown feature probes, conditional styles, runtime loading, or Swup resource lifecycles.
- `docs/markdown-syntax-manifest.md` — required before adding, changing, or retiring custom author-facing Markdown syntax.
- `docs/sidebar-system.md` — sidebar orchestration, page filtering, and Swup synchronization.
- `src/config/README.md` — required before changing configuration types or values.
- `rules/ai-skills.md` — required before adding or changing AI skills or their packaging workflow.
- `docs/npm-package-mode.md` — how the theme behaves when installed as the `shirones` package (config paths, content root, init).
- `docs/packaging-contract.md` — the two-mode contract every theme change must respect; see `rules/project-rules.md` §12 for the sync checklist.
- `docs/ai-skills-maintenance.md` — required for the skills/project documentation split and release checklist.
- The nearest nested `AGENTS.md` — local rules are additive and narrower than this file. The page-scope file is intentionally named `src/pages/_AGENTS.md`; the leading underscore keeps Astro from treating it as a route.
- `.agents/skills/README.md` — task-scoped AI skills for developers and theme users; consult the matching skill (and keep its content in sync) when working in its domain.

## Validation

- Common commands: `pnpm.cmd astro dev --port 4321`, `npx.cmd astro check`, `npx.cmd playwright test tests/site/<spec>.spec.ts`, `pnpm.cmd check:manifest`, `pnpm.cmd exec biome ci ./src`, `pnpm.cmd type-check`, and `pnpm.cmd build`.
- `pnpm.cmd lint` and `pnpm.cmd format` include `--write`; do not use them as read-only review checks. Use `pnpm.cmd exec biome ci ./src` when validation must not modify files.
- Run the smallest relevant Playwright fragment plus `tests/site/a11y.spec.ts` for page/component changes. Run album, icon, or motion fragments when those domains change. The visual suite uses local snapshots that are ignored by Git; update them only after confirming every difference is intentional, and do not absorb unrelated page-height or environment drift.
- If Stylus/Svelte changes appear stale in dev, clear `node_modules/.vite` and `.astro` and restart. If a Markdown/rehype/remark change appears stale, clear `.astro/data-store.json` and restart.
- Wait for theme initialization (`--mc-primary`) and `onload-animation` convergence before asserting computed styles or running accessibility checks.

## Repository context

- Sidebar configuration flows from `src/config/sidebarConfig.ts` through the `componentMap` registry in `src/components/organisms/SideBar.astro` to widget rendering. `SidebarPage` in `src/types/sidebarConfig.ts` is authoritative for page identifiers (`home`, `archive`, `friends`, `moments`, `anime`, `compass`, `albums`, `about`, `categories`, `tags`, `post`). The `pages` filter reads `data-current-page` from `#swup-container` on SSR and after Swup replacement.
- Motion primitives live in `src/utils/motion.ts` (`fadeOutThenHide`, `flipFromRect`, `revealIn`, `collapse`); `prefersReducedMotion()` must be honored.
- Atom inventory and count are authoritative only in `src/components/atoms/manifest.json`; do not maintain a second hard-coded count in instructions or prose.
- Canonical page templates are under `src/layouts/`; `src/components/layout/` is not a parallel template layer.
