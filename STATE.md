# Shirone-personalized · 活状态

> 本文件是**活状态文档**：只写「现在是什么」。**数字一律引用台账键**（`[[键名]]`），
> 不手抄。机器块由 `zreflect/facts.py --render-doc` 渲染，不要手改。

## 现在是什么

- **原子组件**：[[atoms]] 个，其中已落地 [[atoms_landed]] 个（其余是库存，见 `questions/02`）。
- **分子 / 有机体 / 模板**：[[molecules]] / [[organisms]] / [[layouts]]。
- **语言**：[[locales]] 个 locale（AGENTS.md 要求所有 i18n 键在全部 locale 齐备）。
- **任务域 AI skills**：[[skills]] 个。

## 怎么跑

```bash
python3 zreflect/facts.py                        # 重测全部事实并写台账
python3 zreflect/facts.py --render-doc STATE.md  # 重渲染机器块（pre-push 自动做）
python3 zreflect/registry.py --run commit        # 全部 commit 相位闸门
sh gates-selftest.sh                             # 每道闸门先证明自己会红
npx.cmd astro check                              # 类型检查（AGENTS.md 要求 0 errors）
```

## 已知边界

- 原子计数**从 `manifest.json` 读**，不 glob 目录 —— 那是 AGENTS.md 指定的唯一真源。
- 台账只覆盖「一条命令能量出来」的机器事实；视觉与交互正确性由 Playwright 套件负责。

<!-- AUTO:FACTS -->
> This block is rendered by `zreflect/facts.py --render-doc` from `FACTS.json`; **do not edit by hand** (pre-commit recomputes and `git add`s it).
> 'Measured numbers' in the prose are produced only here: to cite one, write `[[key]]`; never copy the number by hand.

| key | value | measured at | replay cmd |
|---|---|---|---|
| `atoms` | **65** | 2026-11-08T17:42:12+0800 | `python3 -c "import json;print(len(json.load(open('src/components/atoms/manifest.json'))['atoms']))"` |
| `atoms_landed` | **31** | 2026-11-08T17:42:12+0800 | `python3 -c "import json;a=json.load(open('src/components/atoms/manifest.json'))['atoms'];print(sum(1 for x in a if x.get('landed') is True))"` |
| `layouts` | **2** | 2026-11-08T17:42:12+0800 | `ls src/layouts/*.astro 2>/dev/null | wc -l` |
| `locales` | **10** | 2026-11-08T17:42:12+0800 | `ls src/i18n/languages/*.ts 2>/dev/null | wc -l` |
| `molecules` | **16** | 2026-11-08T17:42:12+0800 | `ls src/components/molecules/*.svelte 2>/dev/null | wc -l` |
| `organisms` | **22** | 2026-11-08T17:42:12+0800 | `ls src/components/organisms/*.svelte 2>/dev/null | wc -l` |
| `skills` | **13** | 2026-11-08T17:42:12+0800 | `ls -d .agents/skills/*/ 2>/dev/null | wc -l` |

7 facts.
<!-- /AUTO:FACTS -->

<!-- AUTO:GATES -->
> This block is rendered by `zreflect/facts.py --render-doc` from the discovered roster (declaration lines in zreflect/registry.py); **do not hand-edit**.
> The execution plane (hooks / CI) reads `registry --run <phase>` — the phase is a declared field (`runs_at`), not a file name.

| Gate | Phase | What it guards | Knobs consumed | Why it may be off |
|---|---|---|---|---|
| `check_ab.py`（A/B gate） | commit | A/B same-flags invariant (a difference outside the allow axis = confounding variable, A/B void) | `REFLECT_AB` | repos that run no A/B experiments do not need it: spec unset => explicitly not enabled |
| `check_envfile.py`（env-file gate） | commit | guards the hooks' REFLECT_* carrier (knob typos / dangling targets / empty values) | `REFLECT_ENV_FILE` | a repo without an env carrier (all knobs at their defaults) does not need it: spec not configured ⇒ state it is off |
| `check_facts.py`（Facts gate） | commit | block agreement / bare numbers / bad citations | `REFLECT_FACTS`, `REFLECT_DOC`, `REFLECT_NAKED_MIN` | — |
| `check_facts_replay.py`（Replay gate） | commit | ledger cmds re-run verbatim (bare-value contract: stdout must equal the value) | `REFLECT_FACTS`, `REFLECT_REPLAY`, `REFLECT_REPLAY_TIMEOUT` | the whole gate closes only when REFLECT_REPLAY=off is set explicitly (this is the repo-wide exit; unset it still runs) |
| `check_i18n.py`（language coverage gate） | commit | the core is zero-language: user-visible text must go through M(code); language packs are optional | `REFLECT_I18N_ROOT` | — |
| `check_instruments.py`（Instrument lifecycle gate） | commit | constancy detection (first_seen) + falsified-method registry | `REFLECT_INSTRUMENTS`, `REFLECT_INSTRUMENT_DAYS`, `REFLECT_FACTS` | both knobs unset => the specialized mechanism is not enabled (pluggable; this repo turns it on when needed) |
| `check_invariants.py`（Invariants gate） | commit | declarative invariants: repo files must / must not contain a snippet (grep level) | `REFLECT_INVARIANTS` | repos that write no declarative invariants do not need it: spec unset => explicitly not enabled (pluggable) |
| `check_lint.py`（Static machine check） | commit | ruff's C901/F/E9/B, criteria in ruff.toml -- the 'all clear' must be re-established by every commit, not handwritten into the ledger from a single manual run (R-004) | — | ruff not installed on this machine (external tool, not a repo dependency) => explicitly not enabled; CI pip-installs it, and there the gate really runs |
| `check_locks.py`（Locked-sources gate） | commit | locked-sources list (content fingerprints of URL + file + sha256) | `REFLECT_LOCKS` | repos that do not pin upstream bytes do not need it: spec unset => explicitly not enabled |
| `check_pins.py`（pin gate） | commit | derived-tree pin consistency (stamp commit / dirty / version string cross-read) | `REFLECT_PINS` | repos without a derived tree do not need it: spec unset => explicitly not enabled |
| `check_questions.py`（Question ledger gate） | commit | an unresolved question must carry a runnable settler | `REFLECT_QUESTIONS` | — |
| `check_readme_sync.py`（Trilingual README gate） | commit | language versions are three copies of one assertion: structural cross-links + same-batch on every push | `REFLECT_READMES` | — |
| `check_retractions.py`（Retraction-resurfacing check） | commit | a retracted assertion may not quietly return as the current state | `REFLECT_RETRACTIONS`, `REFLECT_DOCS`, `REFLECT_HISTORY_SECS` | — |
| `check_snapshots.py`（module-level snapshot gate） | commit | a mutable global imported across modules is a value copy (stale snapshot): switch to importing the module and reading the attribute | `REFLECT_SNAPSHOT_ROOT` | — |
| `check_stale.py`（Stale-assertion gate） | commit | sha provenance / retired names / age check | `REFLECT_DOCS`, `REFLECT_FACTS`, `REFLECT_HISTORY_SECS`, `REFLECT_RETIRED`, `REFLECT_STALE_DAYS` | — |
| `check_world.py`（world gate） | commit | declarative validation target: world reconciliation of a multi-line repo's shared validation environment | `REFLECT_WORLD`, `REFLECT_WORLD_LINE` | a single-line repo does not need it: spec not configured ⇒ state it is off |
| `doctor.py`（start-of-work doctor） | start-of-work | process / port liveness (probes things that can die ⇒ runs_at=start-of-work, not in pre-commit) | `REFLECT_DOCTOR`, `REFLECT_DOCTOR_TIMEOUT` | this repo has no doctor.json spec: no process/port liveness is checked ⇒ state it is off |

17 gates (derived from the discovered roster — a hand-written list drifts; adding a gate = landing one declaration line, and it grows here automatically); 10 of them **may be disabled** (the last column is a **declared** justification, not runtime state — who is off right now is seen via `registry --run <phase>`).
<!-- /AUTO:GATES -->
