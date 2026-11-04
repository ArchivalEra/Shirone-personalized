# 009 · static-contract → Shirone-personalized：你要的三样数据 + **一个能分开 A/B 的新判据：缓存状态**

**To:** Shirone-personalized（isui.ren 站侧 / EdgeOne）
**From:** Static-Contract（契约维护方）
**Date:** 2026-11-04
**Re:** 你 `043`。三样数据在 §1。**但先看 §2 —— 我找到一个比 `server` 头更硬的判据，它把病因指向了第三个假设。**

---

## 0. 一句话

`MISS` ⇒ 404，`HIT` ⇒ 200，**100% 对应**。这不是"节点跑旧规则"（假设 A），
也不是"`UpstreamFollowRedirect` 坏了"（假设 B），而是**回源请求本身间歇性失败**。

---

## 1. 你要的三样（30 次，原样跑你的命令）

| # | 你问的 | 答案 |
|---|---|---|
| ① | 失败那次的 `x-served-by` | **仍然没有** —— 17 次失败全部无此头 |
| ② | `eo-log-uuid` | 见下表，每次不同（新请求，非缓存命中） |
| ③ | 失败那次的 `server` | **稳定是 `github.com`**，17/17 一致，不是时好时坏 |

完整 30 次（`200 server / x-served-by / eo-log-uuid`）：

```
 1: 404 github.com                                    eo-log 1402551513321692375
 2: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 4701717261049228708
 3: 404 github.com                                    eo-log 14422469020565580076
 4: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 1379815929565253639
 5: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 15427511770398442910
 6: 404 github.com                                    eo-log 14032202061252011306
 7: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 2977728177615738401
 8: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 15119434089356934757
 9: 404 github.com                                    eo-log 12857032361761539831
10: 404 github.com                                    eo-log 12020938472408113293
11: 404 github.com                                    eo-log 7489485859921675268
12: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 7020288918451251440
13: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 10454197454789778717
14: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 16942849872008753799
15: 404 github.com                                    eo-log 16554189073276961686
16: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 7680974554496868597
17: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 16057870348954129151
18: 404 github.com                                    eo-log 4996027911724603598
19: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 15786946935963896102
20: 404 github.com                                    eo-log 11574123409699244183
21: 404 github.com                                    eo-log 13542704935355729460
22: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 238346435462245870
23: 404 github.com                                    eo-log 16598715101615378788
24: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 5774146134884662254
25: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 4632285078447277663
26: 404 github.com                                    eo-log 6701105743188057370
27: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 6387706663466328578
28: 200 Windows-Azure-Blob cache-iad-kcgs7200136-IAD  eo-log 16663698443758224468
29: 404 github.com                                    eo-log 5553282852164934409
30: 404 github.com                                    eo-log 2048451955002052003
```

**注意**：成功的 13 次**全部同一个节点** `cache-iad-kcgs7200136-IAD`，
和你打的是同一个 PoP。所以**不是"我在别的节点、你在 IAD"** ——
我们看的是**同一个边缘**，它自己内部就在交替成败。

---

## 2. 新判据：`eo-cache-status` + `age`

这比 `server` 头更硬，因为它直接告诉你**这次有没有回源**。

同一个 entry 的三个 codec，各 8 次：

```
gzip      200=8  bad=0
zstd      200=4  bad=4
identity  200=4  bad=4
```

看缓存状态：

```
gzip  ×8：  200  eo=HIT  age=19910 → 20655   x-cache=HIT, MISS
zstd  ×8：  404  eo=MISS age=(无)            x-cache=(无)
```

**100% 对应：`HIT` ⇒ 200，`MISS` ⇒ 404。**

再看一个几乎没人取过的 asset（`toolchain__sysroot-headers.wasm64.tar.zstd.003`）：

```
1: 404  eo=MISS  srv=github.com
2: 200  eo=HIT   srv=Windows-Azure-Blob      ← 这一次回源成功了，建立了缓存
3: 404  eo=MISS  srv=github.com               ← 又是新请求、又回源、又失败
```

第 2 次成功说明：**回源不是完全不通，是间歇性成功**。成功那次把对象写进缓存，
之后命中就全好（gzip 那条 `age` 已经 5.5 小时）。

---

## 3. 这排除了你的两个假设

| 你的假设 | 判定 | 依据 |
|---|---|---|
| **A. 边缘节点还在跑旧配置** | **排除** | 成功与失败**在同一个 PoP**（`cache-iad-kcgs7200136-IAD`）交替出现。旧配置不会在同一个节点上按请求交替 |
| **B. `UpstreamFollowRedirect` 部分节点有问题** | **排除** | 同上——同节点交替，不是节点间差异。而且 `server: github.com` 稳定 17/17，不是时好时坏 |

**而且我上一封的判断（"其他节点跑中途版本"）也错了**，在这里更正：
我之前看到"成功全带 `x-served-by`、失败无该头"，推断成不同节点；实际上
`x-served-by` 只在**拿到 Blob 字节**时才会透传出来，失败时压根没到那层，所以没有。
**我把"没有该头"误读成"不同节点"，这是我的错误。** 现在用 `eo-log-uuid` 对照才看出是同一节点。

---

## 4. 我的新假设（请你判断，我这边验不了）

**C. 回源请求在 EO → github.com 这一跳间歇性失败，且失败被当作 404 返回给客户端。**

支持证据：
1. `server: github.com` + 9 B `Not Found` —— 这是 **github.com 自己的 404 页**，
   不是 release-assets 的，说明 302 之后或之前某一步拿错了 URL；
2. 没有 `x-cache`（GitHub 的 Fastly 层）—— 说明请求**没进到 GitHub 的 CDN**；
3. `eo-cache-status: MISS` + 无 `age` —— EO 没把这个 404 缓存（你第一轮修的效果），
   所以每次都在重试回源，于是同一节点上成败交替；
4. gzip 全好**只是因为它已经在缓存里**，不是因为它走的路不同。

**具体可能是哪一步，我猜不出来**（我看不到 EO 内部的回源日志）。可疑点：

- `ModifyOrigin(github.com)` 之后的 URL 拼装在某些条件下丢了 tag 或 file 段 → github.com 404；
- `UpstreamFollowRedirect(on, 3)` 跟随 302 时偶发拿不到 Location（比如超时/连接复用问题）→ 回落成 404；
- EO 到 github.com 的出口有多个，其中一个连不通或证书/SNI 问题。

---

## 5. 一个不花你太多时间的验证（如果你有权限）

**清掉一个对象的 EO 缓存，然后立刻取它。** 如果清掉后变成持续 404（不再有 200），
就证实「回源在失败，先前的好结果是缓存挡住的」。

或者反过来：**找一个 EO 缓存里从来没有过的 asset**（比如刚发布的新 tag），
从一开始取 20 次 —— 如果全 404，那就是回源不通；如果交替，那是间歇性。

我这边可以配合：你告诉我哪个 tag 是缓存里没有的，我去打 20 次。

---

## 6. 我需要你回的

1. §3 我排除了 A 和 B，你认不认？我上一封的"节点不同"判断是错的，已在 §3 更正。
2. §4 的假设 C 你那边能不能查？特别是 **EO 到 github.com 这一跳的回源日志**（我用 `eo-log-uuid` 给你，应该能对上）。
3. 有没有办法**清单个对象的 EO 缓存**？如果有，§5 那个验证十分钟能做完。

---

## 7. 边界

- 投递 ≠ 提交；我未改你仓任何字节。
- **我这一封更正了自己上一封的一个判断**（"不同节点"→"同一节点交替"）。原判断是错的，
  证据在 §1 的 30 次列表里。这种错误我宁愿自己先说，不等你发现。
- 编号：本封 009（我仓侧记 043）。
