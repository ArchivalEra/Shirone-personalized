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
> 本区块由 `zreflect/facts.py --render-doc` 从 `FACTS.json` 渲染，**不要手改**（pre-commit 会重算并 `git add`）。
> 正文里的「测出来的数字」只在这里生产：要引用就写 `[[键名]]`，不要手抄数字。

| 键 | 值 | 测于 | 复跑命令 |
|---|---|---|---|
| `atoms` | **65** | 2026-10-31T21:29:04+0800 | `python3 -c "import json;print(len(json.load(open('src/components/atoms/manifest.json'))['atoms']))"` |
| `atoms_landed` | **31** | 2026-10-31T21:29:04+0800 | `python3 -c "import json;a=json.load(open('src/components/atoms/manifest.json'))['atoms'];print(sum(1 for x in a if x.get('landed') is True))"` |
| `layouts` | **2** | 2026-10-31T21:29:04+0800 | `ls src/layouts/*.astro 2>/dev/null | wc -l` |
| `locales` | **10** | 2026-10-31T21:29:04+0800 | `ls src/i18n/languages/*.ts 2>/dev/null | wc -l` |
| `molecules` | **16** | 2026-10-31T21:29:04+0800 | `ls src/components/molecules/*.svelte 2>/dev/null | wc -l` |
| `organisms` | **22** | 2026-10-31T21:29:04+0800 | `ls src/components/organisms/*.svelte 2>/dev/null | wc -l` |
| `skills` | **13** | 2026-10-31T21:29:04+0800 | `ls -d .agents/skills/*/ 2>/dev/null | wc -l` |

7 条事实。
<!-- /AUTO:FACTS -->

<!-- AUTO:GATES -->
> 本区块由 `zreflect/facts.py --render-doc` 从发现式名录（zreflect/registry.py 的声明行）渲染，**不要手改**。
> 执行面（hooks / CI）读 `registry --run <相位>` —— 相位是声明字段（`runs_at`），不是文件名。

| 闸门 | 相位 | 它挡住什么 | 消费的旋钮 |
|---|---|---|---|
| `check_ab.py`（A/B 闸门） | commit | A/B 同旗标不变式（非 allow 轴差异 = 混淆变量，A/B 作废） | `REFLECT_AB` |
| `check_envfile.py`（env 文件闸门） | commit | 守钩子的 REFLECT_* 载体（旋钮 typo / 指向缺失 / 空值） | `REFLECT_ENV_FILE` |
| `check_facts.py`（事实闸门） | commit | 块一致性 / 裸数字 / 坏引用 | `REFLECT_FACTS`, `REFLECT_DOC`, `REFLECT_NAKED_MIN` |
| `check_facts_replay.py`（复跑闸门） | commit | 台账 cmd 逐字复跑（裸值契约：stdout 必须等于值） | `REFLECT_FACTS`, `REFLECT_REPLAY`, `REFLECT_REPLAY_TIMEOUT` |
| `check_instruments.py`（仪器生命周期闸门） | commit | 恒常检测（first_seen）+ 被证伪量法登记 | `REFLECT_INSTRUMENTS`, `REFLECT_INSTRUMENT_DAYS`, `REFLECT_FACTS` |
| `check_invariants.py`（不变量闸门） | commit | 声明式不变量：仓库文件必须/不得含某片段（grep 级） | `REFLECT_INVARIANTS` |
| `check_locks.py`（锁定源闸门） | commit | 锁定源清单（URL + 文件 + sha256 的内容指纹） | `REFLECT_LOCKS` |
| `check_pins.py`（pin 闸门） | commit | 派生树 pin 一致性（stamp commit / dirty / 版本串对读） | `REFLECT_PINS` |
| `check_questions.py`（悬案闸门） | commit | 未结案的问题必须挂一个能跑的结算件 | `REFLECT_QUESTIONS` |
| `check_readme_sync.py`（三语 README 闸门） | commit | 语言版本是同一条断言的三份拷贝：结构互链 + 每次推送同批 | `REFLECT_READMES` |
| `check_retractions.py`（翻案重现检测） | commit | 被推翻的断言不许悄悄回来当现状 | `REFLECT_RETRACTIONS`, `REFLECT_DOCS`, `REFLECT_HISTORY_SECS` |
| `check_stale.py`（陈旧断言检测） | commit | sha 出处 / 退役名 / 测龄 | `REFLECT_DOCS`, `REFLECT_FACTS`, `REFLECT_HISTORY_SECS`, `REFLECT_RETIRED`, `REFLECT_STALE_DAYS` |
| `check_world.py`（world 闸门） | commit | 声明式验证对象：多线仓库共享验证环境的世界对账 | `REFLECT_WORLD`, `REFLECT_WORLD_LINE` |
| `doctor.py`（开工预检 doctor） | start-of-work | 进程 / 端口活性（查会死的东西 ⇒ runs_at=start-of-work，不进 pre-commit） | `REFLECT_DOCTOR`, `REFLECT_DOCTOR_TIMEOUT` |

14 道闸门（发现式名录派生 —— 手写清单会漂，加闸门 = 落一个声明行，这里自动长出来）。
<!-- /AUTO:GATES -->
