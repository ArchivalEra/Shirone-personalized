# 未完成项（2026-11-01，断电恢复后）

> **这份文件的用途**：断电/上下文压缩后，能靠它直接接着干，不用重新调查。
> 每条都写了**证据位置**与**下一步动作**，不写「大概」「可能」。

---

## 0. 断电前实际完成到哪

| 项 | 状态 | 证据 |
|---|---|---|
| Einfacht 接入 5 个仓 | **完成** | 各仓 `FACTS.json` + `STATE.md`，7 道闸门全绿、自证 14/14 |
| Bahnhof 跳过 Einfacht | **完成（按用户决定）** | 禁中文与机制冲突，无解 |
| GitRoll 数据抓取 15 仓 | **完成** | `ArchivalEra/trash-can@gitroll/2026-10-31/` 15 个 md |
| GitRoll spec | **完成** | `Shirone-personalized/docs/spec-gitroll-remediation.md` |
| 派单 issue（2 个有数据的仓） | **完成** | `My-Shirone-Plugins#8`、`isui.ren-Bahnhof#1`，均打 `ready-for-agent` |
| heart 对冲翻案 | **完成** | `bab597fa` + `0b784c01`（R-001 进 retractions） |
| `mail/118` 勘误给 Octave 集群 | **已投出**（未提交，符合投递规则） | `Octave-Extra-Content/mail/118-shirone-hedge-correction.md` |

---

## 1. ★ 未完成：My-Shirone-Plugins 的 GitRoll 整改（**主任务，没跑起来**）

**证据**：`git log` 最新是 `23e4a24 feat(facts): 接入 Einfacht...`，**没有任何 `fix(gitroll)` 提交**。

子代理在断电前后没产出。待修数量：**A 档 29 条 + B 档 47 条 + C 档 4 条**。

**还有一个未提交的小尾巴**（已确认无害，闸门 7/7 全绿）：
```
M reflect-hooks/Einfacht.env   ← REFLECT_INVARIANTS 从空串改成整行注释
```

**下一步**：
1. 先 `git add reflect-hooks/Einfacht.env && git commit -m "fix(facts): REFLECT_INVARIANTS 改整行注释（空串会触发 check_envfile 报错）"`
2. 重派子代理跑整改，清单在 `gh issue view 8 --repo ArchivalEra/My-Shirone-Plugins`
3. 明细全文在 `trash-can/gitroll/2026-10-31/My-Shirone-Plugins.md`

**为什么要分档**：A 档机械安全可批量改；B 档 47 条里真正值得改的是 7 条 `Group parts of the regex`（真 bug），认知复杂度类只做最严重的几个。

---

## 2. 部分完成：isui.ren-Bahnhof 的 GitRoll 整改

**已完成 2 条**（子代理跑了，断电前提交了）：
- `013bf29 fix(gitroll): mark component props as read-only`（规则 8，2 条）
- `b7115ce fix(gitroll): remove useless raf assignments`（规则 9，2 条）

**剩余**（原始 27 条减去已修 4 条，减去 C 档 9 条 ≈ **14 条**）：

| # | 规则 | 条数 | 档 | 位置 |
|---|---|---|---|---|
| 1 | `Unexpected var, use let or const` | 4 | **C**（wasm-bindgen 产物） | `wave-wasm/bahnhof_wave.js` |
| 2 | Cognitive Complexity from **51** | 2 | B | `timetable.ts:309` |
| 5 | Cognitive Complexity from **58** | 1 | B | `timetable.ts:516` |
| 6 | Cognitive Complexity from 19 | 1 | C（同产物文件） | `bahnhof_wave.js:352` |
| 3 | nest functions >4 deep | 1 | B | `Board.tsx:603` |
| 4 | `Remove this use of the "void"` | 1 | A | `timetable.ts:446` |
| 7 | nested ternary | 3 | B（其中 1 条在产物里→C） | `Board.tsx:255` 等 |
| 10 | unused import `DESTINATIONS` | 1 | A | `Board.tsx:24` |
| 11 | unused import `ComponentChildren` | 1 | A | `Board.tsx:27` |
| 12 | `Use <output> instead of "status"` | 1 | B | `Board.tsx:287` |
| 13 | unnecessary assertion | 1 | A | `Board.tsx:523` |
| 14 | duplicate selector `.board-search` | 1 | B | `styles.css:322` |
| 15 | **conditional structure blocks 全一样** | 1 | **B（真 bug）** | `timetable.ts:539` |
| 16 | nullish coalescing `??=` | 1 | A | `wave-engine.ts:30` |
| 17 | Handle this exception | 1 | C（产物里） | `bahnhof_wave.js:162` |
| 18 | too many parameters (10) | 1 | C（产物里） | `bahnhof_wave.js:180` |
| 19 | Extract assignment of "len" | 1 | C（产物里） | `bahnhof_wave.js:294` |

**A 档剩 4 条**（void / 2 个 unused import / assertion / `??=`）—— 一次提交可清。

**下一步**：重派子代理，或直接手做这 4 条 A 档（很快）。

---

## 3. 待你决定：GitRoll 只扫到我 2 个仓

**没有 GitRoll 数据的 4 个仓**：

| 仓 | 为什么没数据 |
|---|---|
| `Shirone-personalized` | 74MB **private** —— GitRoll 没扫 |
| `isui.ren-Blog` | 10MB **private** —— 没扫 |
| `isui.ren-heart` | 代码主要在 **deploy 分支**（产物），main 分支没被扫 |
| `ArchivalEra` | 只有 README + 一张卡，太小 |

**要覆盖它们需要**：去 GitRoll 触发扫描（需登录态，之前用 Chromium profile + CDP 做过一次，登录可能已过期）。

---

## 4. 待确认：`mail/118` 发晚了没有

我投了勘误给 Octave-Extra-Content，更正「禁止中间件内对冲」这条错误判据。**如果他们的 v3 已经定稿并开始实施，这封信就晚了。**

**判断方法**：看 `Octave-Extra-Content/mail/` 有没有回信（119+）。

---

## 5. 遗留观察（不是任务，但值得记）

- **`isui.ren-heart-main` 与 `isui.ren-heart`（deploy 工作树）是两个 worktree**，Einfacht 只在 `-main` 里。deploy 分支每次孤儿重建，装任何钩子都会消失——这是刻意的。
- **`mail/` 里的信全部只落文件、没提交**（符合「投递 ≠ 提交」）。对方的 111/115/117 已被归档进它们的 `read/`。
- **`Shirone-personalized` 有 9 个未跟踪项**（`.video_agent/`、`.zcodeignore`、`mail/`、`public/assets/posts/` 等），其中 `mail/` 和 `docs/static-dist-design.md` 是本次会话产物，其余是既有未跟踪垃圾。

---

## 恢复工作的最短路径

```bash
# 1. 收尾 Plugins 的 env 改动
cd /mnt/hdd/zcode-projects/My-Shirone-Plugins
git add reflect-hooks/Einfacht.env && git commit -m "fix(facts): REFLECT_INVARIANTS 改整行注释"

# 2. 拿回 GitRoll 明细（不在 /tmp 了，在私有仓）
git clone https://github.com/ArchivalEra/trash-can.git /tmp/tc

# 3. 看派单清单
gh issue view 8 --repo ArchivalEra/My-Shirone-Plugins
gh issue view 1 --repo ArchivalEra/isui.ren-Bahnhof

# 4. 重派子代理（Plugins 全量、Bahnhof 剩余 14 条）
```