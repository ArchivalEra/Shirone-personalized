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
| **GitRoll 整改（两个仓）** | **完成（2026-11-01 收尾）** | 见 §1、§2，均已推送并更新 issue |

---

## 1. ✅ 已完成：My-Shirone-Plugins 的 GitRoll 整改

**20 个提交，已推送 `2731848..3342e24`**。issue `#8` 已留完成评论。

- A 档 29 条零残留（6 条规则，每规则一次提交）
- B 档 **51 条**（不是 issue 写的 47——少计了 4 条 form label）：改 36、记录 11 条不改理由、4 条随文件删除
- C 档 4 条：`prototype-admin.html` 零引用 → 删文件
- 测试 179/179，Einfacht 闸门 7/7

**两条真 bug**：`register-device.mjs` 正则 `$` 只绑一个分支（`https://h/activity/other` → `https://h/other`）；12 条 `i++` 是解析器消费参数值，不能删（改 `for`→`while`，43 组 argv 证明等价）。

报告：`My-Shirone-Plugins/docs/gitroll-2026-11-01-report.md`

---

## 2. ✅ 已完成：isui.ren-Bahnhof 的 GitRoll 整改

**14 个提交，已推送 `a0fa862..3daf68c`**。issue `#1` 已留完成评论。

- A 档 5/5 零残留（`Board.tsx:523` 处断言是真问题：`Array.from(...) as HTMLElement[]` 断言了产生不了的类型）
- B 档 7 条：5 条改完、2 条部分修（复杂度 51×2 的 refill 语义三处确实不同，统一会改变去重行为，已回滚）
- C 档 9 条：`bahnhof_wave.js` 是 wasm-bindgen 产物，未动（已核实）
- **真 bug 已修**：`timetable.ts:539` 两个分支都 `delete`，存活性判断完全无效
- 调度器重构独立验证：15 个状态快照（rows+mem digest）逐字一致
- 构建 rc=0、测试 12/12

报告：`isui.ren-Bahnhof/docs/gitroll-2026-11-01-report.md`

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
- **`pretext-masonry` 的 `dist/` 是 gitignore 产物**：没构建过时 3 个测试文件全失败，那是环境缺失不是代码问题。`pnpm build` 在本仓 6 个插件上会因 pnpm 10 的 ignored-builds 策略退出非零（即使 `tsc` 成功），验证要用 `node_modules/.bin/tsc` 直接调。
- **本仓 pre-push 强制每次推送更新 `maintaince.md`**——已记录本次整改（`3342e24`）。

---

## 恢复工作的最短路径

目前没有待办的技术工作。若要继续：

```bash
# GitRoll 覆盖剩下 4 个仓（需先人工登录 gitroll.io）
# → 见 §3

# 重新扫描看分数变化（需登录态）
# → 由维护者人工触发

# 看两个仓的整改结论
gh issue view 8 --repo ArchivalEra/My-Shirone-Plugins
gh issue view 1 --repo ArchivalEra/isui.ren-Bahnhof
```