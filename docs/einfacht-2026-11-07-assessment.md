# Einfacht 新版接入评估（2026-11-07，无人值守任务）

> **⚠️ 2026-11-07 范围裁定更正（用户）**：本会话只管辖 **isui 相关仓（isui.ren-Bahnhof /
> isui.ren-heart-main / isui.ren-heart）与插件仓（My-Shirone-Plugins）**，外加自己
> （Shirone-personalized）。Static-Contract、Octave 集群（Extra-Content / Full-Wasm / UI /
> OpenModelica-Full-Wasm）、LLVM-wasm、Einfacht **都不在本会话管辖内**（集群其他会话的产地，
> 只有投信权）。本文档 §1 里对这些仓的「保留并接入」裁定**作废**，仅 §0 的事实调查仍有效。
>
> **越界已全部清理**（实测 2026-11-07）：被用户终止的子代理里，B 在 LLVM-wasm 工作区留了
> 42 个文件改动 → 已 `git checkout` + `git clean` 还原到 HEAD（基线回到 failed=1 原状）；
> 其余越界仓（SC / Extra-Content / OpenModelica / Octave-Full-Wasm）非 mail 改动 = 0；
> Einfacht 上游零改动。各自的信件（mail/）未动。
>
> **管辖内实际待办**：本会话管的 3 个仓里，只有 My-Shirone-Plugins 接了 Einfacht
> （旧版，闸门绿）。Bahnhof 零接入（裁定不变），heart-main 无 Einfacht。
> ⇒ 管辖内的 Einfacht 整改 = Plugins 一个仓是否升级新版（且不急——它当前绿）。

> 用户裁定背景：Einfacht 新版大刀阔斧改过，让我评估所管理的仓**哪些摘除、哪些保留并接入新版**，
> 然后派子代理整改。本文档是裁定的落盘；各仓整改由子代理执行，完成后回填结果。

## 0. 新版（上游 HEAD `b815cd1`）相对各仓 vendored 旧版（`6e4e6e8` / 11-01 接入版）的关键变化

- **与宿主解耦**：删 `.zcode/` 接线与 `check_wire`，套件只暴露宿主无关的 `next.py`；
- **闸门只审套件**（`0a70e39`）：`check_lint` / `check_i18n` / `check_snapshots` 不再收全仓 `.py`，
  改为只审声明了 `MODULE` / `GATE` 的套件模块——**这正是旧版接入仓 red 的根源**
  （实测一个真项目被挑出 149 条 ruff + 59 条中文，全部指向宿主自己的文件）；
- **bootstrap 打通**：`facts.py --init`；「真项目形状」做成常驻判据（带 build.sh 的仓必须能走完 bootstrap）；
- **工程收口**：复杂度阈值 15→8、单一产地原则、`subprocess.run` 缺 `encoding` 常驻判据、
  `knobs.flag()` 三态、发现式语言名录、CI Linux/Windows 矩阵；上游自证 7 PASS / 0 FAIL（实测）；
- **hooks 形状**：`reflect-hooks/` 新增 `gate.py` + `install.py`，pre-commit/pre-push 与旧版差 36/66 行；
  `Einfacht.env` 仍是可插拔的仓侧文件（机制层升级不动它）。

## 1. 逐仓裁定

| 仓 | 现状（实测 2026-11-07） | 裁定 | 理由 |
|---|---|---|---|
| **Octave-Extra-Content** | zreflect 核心四文件 == 上游 HEAD；hooks 已是新版形状（gate.py/install.py）；基线 `commit` 相位 failed=1（`check_i18n`） | **保留，对齐残留差异** | 已在新版线上；i18n red 疑似个别文件未随新版收窄范围，逐文件 diff 对齐即可 |
| **OpenModelica-Full-Wasm** | zreflect 是**子模块**且 == 上游 HEAD；基线 failed=2（`check_facts` / `check_i18n`） | **保留，bump 子模块指针 + 重测** | 机制已新；红的是台账过期，非机制问题 |
| **Static-Contract** | `vendor/Einfacht` 落后上游（HEAD `3fa624b` ≠ `b815cd1`）；hooks 已是新版形状；基线 failed=3（facts_replay / i18n / site_lang） | **保留，vendor 同步到上游 HEAD** | vendor 同步 + 保留仓内自有闸门（`check_site_lang` / `check_catalogue` 等） |
| **My-Shirone-Plugins** | 旧版 vendored（11-01）；基线 **7 ran / 0 failed（绿）** | **保留，升级到新版** | 当前绿是运气（旧 i18n 恰好没挑到刺）；升级换到被维护的线，越晚越贵 |
| **LLVM-wasm** | 旧版 vendored `6e4e6e8`；基线 failed=1（`check_facts_replay`：md_files 73≠72、md_lines 9916≠9825） | **保留，升级到新版 + 重测** | 红的根因是台账过期；新版同时把 i18n 范围收窄，一并解决潜在 red |
| **Octave-Full-Wasm** | 旧版 vendored `6e4e6e8`；基线 failed=2（`check_facts` / `check_i18n`） | **保留，升级到新版 + 重测** | 同上；注意自定义 knob（`REFLECT_HISTORY_SECS`、`build/FACTS.json`、`measure_octave`）需过新版 `check_envfile` |
| **isui.ren-Bahnhof** | 无 Einfacht（10-31 用户裁定不接：禁中文与机制冲突） | **摘除＝维持零接入，不改** | 无可摘除之物；裁定沿用，记录在案 |
| （参照）Einfacht 本仓 | 即上游，HEAD `b815cd1` | **不动** | 本轮整改的消费方，不当试验田 |

**没有「需要摘除」的仓**：所有接了 Einfacht 的仓都还在被维护的线上有真实价值
（台账 + 闸门 + 复跑判据），摘除只会丢掉「改动后闸门还绿」的证据链。
Bahnhof 的「摘除」实为零接入的确认。

## 2. 子代理执行面（本轮已派发）

| 代理 | 仓 | 任务 |
|---|---|---|
| A | My-Shirone-Plugins | zreflect+hooks 同步上游 HEAD，env 适配，闸门绿，测试绿，提交+推送 |
| B | LLVM-wasm | 同上 + `facts.py` 重测（md_files/md_lines 漂移）。**【2026-11-07 被用户手动终止，未执行，仓保持原样不重派】** |
| C | Octave-Full-Wasm | 同上 + 自定义 knob 适配 + 重测 |
| D | Static-Contract | `vendor/Einfacht` 同步 HEAD + 仓内自有闸门保留 + 三条 red 处置 |
| E | Octave-Extra-Content + OpenModelica-Full-Wasm | 逐文件对齐 HEAD / bump 子模块指针 + 重测清 red。**【2026-11-07 被用户手动终止，未执行，两仓保持原样不重派】** |

共同边界：不改 Einfacht 上游仓；不碰别人的 mail/；不改仓内 measure_*.py 的语义
（数据层），只允许让它过新版 `measure()` 契约；遇上游不兼容**记录并回报告**，
不擅自改上游。提交规则：各仓自己的提交、conventional commits、推送被闸门拒则修了再推。

## 3. 结果回填（子代理完成后由主会话填写）

| 代理 | 结果 | 闸门 before → after | 测试 | 推送 |
|---|---|---|---|---|
| A | **完成并推送**（`33a19aa`+`9c46fa5`+`61f1ee4` → origin/main，远端确认 61f1ee4）。128 文件同步至上游 **b580052**（任务中上游前进，子代理重对齐）；hooks 换单入口；Einfacht.env 迁仓库根（官方第二落点，修复 vendored 引导自测泄漏）。定制保留：measure_plugins 仅契约适配（PINNED 注释 + encoding），数据语义零改动；`.githooks` 宿主 adapter 保留。闸门 **7/0 → 9 ran / 0 failed**（新增 i18n+snapshots 绿）；harness --selftest 7 PASS；插件测试 0 失败（mellow 1 条按设计跳过）；tsc 9/9。4 条上游不兼容已记录（含 `$0` 交互式加载怪癖），上游仓未动 |
| B | 待回填 | | | |
| C | 待回填 | | | |
| D | 待回填 | | | |
| E | 待回填 | | | |
