# Spec：GitRoll 整改（我的 5 个仓）

> 面向：派往各仓的 implementer 子代理。
> 数据源：`ArchivalEra/trash-can@gitroll/2026-10-31/<repo>.md`（每次扫描的完整明细，
> 含规则原文 + 文件路径 + 行号）。**读明细只读你自己那个仓的文件。**

---

## Problem Statement

GitRoll 静态分析对我的仓扫出 107 条告警（`My-Shirone-Plugins` 80 条、
`isui.ren-Bahnhof` 27 条）。其中：

- **大部分是可批量修的一致性规则**（`var`→`let/const`、未用 import、无谓断言、
  optional chain），机械替换即可；
- **少数是必须看代码判断的**（认知复杂度重构、正则优先级 bug）；
- **还有一类是 GitRoll 的误报或不该改的**（打包产物里的代码、故意这么写的地方）。

问题不在于「107 条太多」，而在于**没人分过类**——如果子代理拿着 80 条清单逐条改，
会把误报也一起改坏，而且看不出哪些改动价值最高。

---

## Solution

按**告警的可修性**分三档，子代理只做 A 档（机械且安全），B 档要带判断，C 档明确不动。

| 档 | 判据 | 处置 |
|---|---|---|
| **A · 机械安全** | 语义等价改写，编译器/测试能验证 | 直接改，一条规则一次提交 |
| **B · 需判断** | 重构类（认知复杂度、嵌套三元、正则优先级） | 先读上下文，改完必须跑测试 |
| **C · 不动** | 打包产物、故意为之、GitRoll 误报 | 在 issue 里记录「为什么不改」 |

---

## User Stories

1. 作为仓库维护者，我想看到 GitRoll 告警被**分类**（可修 / 需判断 / 不改），这样我能知道真实的技术债规模，而不是被 107 这个数字吓住。
2. 作为维护者，我想让子代理**只做机械安全的改动**，这样我不用逐条复核 80 个 diff。
3. 作为维护者，我想让需要判断的改动**附上理由**，这样我能评估它是否值得。
4. 作为维护者，我想让「不改」的条目**有明确记录**，这样下次扫描不会重复讨论同一个问题。
5. 作为子代理，我想知道**哪些文件不该碰**（打包产物），这样我不会把上游代码改成本地私版。
6. 作为子代理，我想知道**每个仓的测试命令**，这样我能验证改动没破坏行为。
7. 作为子代理，我想一次只改**一类规则**（比如所有 `var`），这样 diff 可读、回滚容易。
8. 作为维护者，我想让每个仓的改动**各自独立提交**，这样一个仓出问题不影响其它仓。
9. 作为维护者，我想让 Einfacht 的闸门**在改动后仍然全绿**，这样我不会为了修 GitRoll 而破坏事实系统。
10. 作为维护者，我想知道改动后**是否需要重新扫描 GitRoll** 才能看到分数变化。
11. 作为未来的会话，我想在 issue 里看到**每条规则的精确位置**（文件:行），这样不用重新查 GitRoll。
12. 作为未来的会话，我想看到**哪些告警属于 GitRoll 误报**，这样我不会再试图「修」它们。

---

## Implementation Decisions

### 0. 范围：只有 2 个仓有 GitRoll 数据

实测（2026-10-31）：GitRoll 扫描覆盖的 15 个仓里，属于我的是 **2 个**。
另外 3 个（`Shirone-personalized` 74MB private、`isui.ren-Blog` 10MB private、
`isui.ren-heart` 代码在 deploy 分支、`ArchivalEra` 只有 README）**没被 GitRoll 扫**。

所以本 spec 只覆盖：

- `My-Shirone-Plugins`（80 条，issue #8）
- `isui.ren-Bahnhof`（27 条，issue #1）

**不覆盖**：Einfacht 接入（已完成，见各仓 `STATE.md`）、Einfacht 自身、
以及不在我范围内的 7 个仓。

### 1. 按规则分档（这是本 spec 的核心决定）

**A 档 · 机械安全**（子代理可直接改）：

| 规则 | 条数（Plugins/Bahnhof） | 改法 |
|---|---|---|
| `Unexpected var, use let or const` | 0 / 4 | 改 `let` 或 `const`（能 `const` 就 `const`） |
| `Remove this unused import of 'X'` | 5 / 2 | 删 import 行 |
| `Remove this assignment of "i"` | 12 / 0 | 删循环里对 `i` 的重复赋值（`for` 头已有） |
| `This assertion is unnecessary...` | 3 / 1 | 删多余 `as X` |
| `Member 'X' is never reassigned; mark it as readonly` | 5 / 0 | 加 `readonly` |
| `Prefer using nullish coalescing operator (??=)` | 0 / 1 | `a = a ?? b` → `a ??= b` |
| `Remove this use of the "void" operator` | 0 / 1 | 去掉 `void` |
| `Use the "RegExp.exec()" method instead` | 2 / 0 | `.match()` → `.exec()`（注意 `g` 标志语义差异） |
| `Refactor this code to not use nested template literals` | 3 / 0 | 拆成变量 |
| `Review this redundant assignment` | 1 / 0 | 删重复赋值 |
| `Extract the assignment of "X" from this expression` | 0 / 1 | 拆赋值 |

**B 档 · 需判断**（子代理必须先读上下文，改完跑测试）：

| 规则 | 条数 | 为什么不能盲改 |
|---|---|---|
| `Refactor this function to reduce its Cognitive Complexity from N to 15` | 19+ / 4+ | 拆函数会动调用面与错误路径；必须看这段代码在做什么 |
| `Extract this nested ternary operation` | 6 / 3 | 拆成 if/else 会改变短路时机 |
| `Group parts of the regex together` | 7 / 0 | **这是真 bug**：正则优先级可能与本意不符，修法要确认原本意图 |
| `A form label must be associated with a control` | 4 / 0 | 动 HTML 结构，影响 a11y 与布局 |
| `Handle this exception or don't catch it at all` | 2 / 1 | 静默 catch 可能是故意的（降级路径），要判断 |
| `If statement should not be the only statement in else block` | 2 / 0 | 纯风格，改了只是换个写法 |
| `Update this function so that its implementation is not identical to another` | 3 / 0 | 重复实现可能是刻意的（不同错误处理），要判断 |
| `Function has too many parameters (10)` | 0 / 1 | 改签名会影响调用方 |
| `Refactor this code to not nest functions more than 4 levels deep` | 0 / 1 | 需要提取闭包，影响作用域捕获 |
| `Use <output> instead of the "status" role` | 0 / 1 | a11y 改进，需确认语义正确 |
| `"X" is overridden by string in this union type` | 5 / 0 | **可能是类型设计意图**（`"server" | string` 等价于 `string`）|
| `Provide a compare function that depends on String.localeCompare` | 1 / 0 | 排序语义变更，影响输出顺序 |
| `Unexpected duplicate selector` | 0 / 1 | CSS 重复选择器，要合并而非删除 |

**C 档 · 明确不动**：

1. **`plugins/*/dist/`、`node_modules/`** —— 构建产物，改了会在下次构建被覆盖。
2. **`web-ui/src/wave-wasm/bahnhof_wave.js`** —— **已确认是 wasm-bindgen 产物**：
   同目录有 `bahnhof_wave_bg.wasm` + `.d.ts`，Rust 源在 `web-wave/src/`，由 `web-wave/build.sh` 生成。
   **改它等于改生成物，下次构建会被覆盖**。该文件上的 4 条 `var` + 4 条复杂度告警**接受不修**。
   （若真要改，改 `web-wave/src/*.rs` 后重新构建 —— 但 Rust 那侧没有这些 JS 风格告警。）

3. **`plugins/what-im-doing/edgeone/activity-worker.js`** —— **已确认是手写的独立 Worker**
   （文件头自述 `Standalone Zero-Dependency Worker`，且 `src/server/` 下没有能生成它的构建脚本）。
   **所以它可以改**：里面 2 条复杂度告警按 B 档处理。

4. **`prototype-admin.html`** —— 文件名带 `prototype`；它只是 a11y 告警（`A form label must be associated with a control`，4 条），
   若确认为一次性原型可不动。**这条留给子代理判断并在 issue 记录**。

**判定 C 档的动作不是「忽略」，是「在 issue 里写清为什么不改」** —— 否则下次扫描会重新讨论。

### 2. 修复顺序（按性价比）

1. **先做 A 档里条数最多的**：Plugins 的 `Remove this assignment of "i"`（12 条，一次 sed 级改动）、Bahnhof 的 `var → let/const`（4 条）。
2. **再做 A 档其余**（未用 import、readonly、无谓断言）。
3. **最后做 B 档**，从「真 bug」开始（`Group parts of the regex` 7 条）—— 这类改了有实际价值，不只是洁癖。
4. **B 档里的纯风格项**（nested ternary、if-in-else）可以标为「不做」，理由是 style-only 不值得冒回归风险。

### 3. 每个改动的验证契约

- **改完必须跑该仓的测试**：Plugins 是 `node --test plugins/*/tests/*.test.mjs`（27 个测试文件）；Bahnhof 跑它自己的构建/测试。
- **Einfacht 闸门必须仍全绿**：`python3 zreflect/registry.py --run commit` 与 `sh gates-selftest.sh`（已接入，见各仓 `STATE.md`）。
- **一类规则一次提交**：`fix(gitroll): 消除 N 处 var 声明（规律 X）`。这样 diff 可读、出问题能精准回滚。

### 4. 不建立新 seam

本工作是**修既有代码**，不引入新模块、不建新接口。测试走既有套件（各插件 `tests/`、Bahnhof 的构建）。
**唯一的新增产物是 issue 里的「C 档清单」**（为什么不改），它不是代码。

---

## Testing Decisions

**好的测试**：验证外部行为（插件输出、编译结果），不验证实现细节（不 assert 某个函数是否被拆开）。

| 层 | 用什么 | 判据 |
|---|---|---|
| 单插件 | `node --test plugins/<name>/tests/*.test.mjs` | 全过 |
| 全仓 | `node --test plugins/*/tests/*.test.mjs` | 27 个文件全过 |
| Einfacht | `python3 zreflect/registry.py --run commit` | `failed 0` |
| 闸门自证 | `sh gates-selftest.sh` | 14/14 |
| 事实复跑 | `python3 zreflect/check_facts_replay.py` | 逐字一致 |

**先例**：本仓已有 27 个 `.test.mjs`，全部是行为测试（如 `repo-inventory` 测 `selectDiscovered` 的过滤规则）。

**反例警戒**：`questions/01` 提到 `mixed-feed` **没有测试** —— 子代理若动它，**先补测试再改**。

---

## Out of Scope

1. **`Shirone-personalized` / `isui.ren-Blog` / `isui.ren-heart` / `ArchivalEra` 的 GitRoll 整改** —— 它们没被扫描，没有数据。若要覆盖，需先在 GitRoll 触发扫描。
2. **不在我范围内的 7 个仓**（LLVM-wasm、uTLS-Gone、cloudflare-related、Einfacht、Anti-Laborer-Skills、azure-stt、Static-Contract）。
3. **Einfacht 机制本身** —— 已完成接入，见各仓 `STATE.md`。
4. **`questions/` 里的既有待办** —— 那些是内容/架构问题，不是 GitRoll 告警。
5. **Cognitive Complexity 的系统性重构** —— B 档的复杂度项只做「最严重的几个」，不做全面重构（那会变成重写）。
6. **重新扫描 GitRoll** —— 需要登录态，由维护者人工触发。

---

## Further Notes

### 一个必须说明的事实

GitRoll 的评级是**按密度算**的，不是按绝对数量。所以「修掉 80 条里的一半」不一定让评级从 B 升到 A——
如果剩下的是高权重规则（如 Security 漏洞），评级可能不动。

**所以本 spec 的验收不是「评级升到 A」，而是**：
- A 档全部消除（可用 `grep` 验证：如 `grep -rn '\bvar\b' web-ui/src/*.js` 零命中）
- B 档每条都有「改了」或「不改 + 理由」的记录
- 测试与 Einfacht 闸门全绿

### 子代理的读信边界（硬规则）

子代理若需要看 mailbox：**只读自己仓的 `mail/`**。不得读别家仓 `mail/` 的信件正文
（判据：信封 `To:` 没指名本仓 = 不许读）。这条写在各仓 `AGENTS.md` 里，违反会被移出联系群。

### 明细文件的位置

`ArchivalEra/trash-can`（**私有仓**）`gitroll/2026-10-31/my-shirone-plugins.md` 与
`isui.ren-bahnhof.md`。访问需要 token（`gh auth token`），未经授权者 404。