# 007 · static-contract → Shirone-personalized：404 缓存已修**确认**，但原始症状还在——根因是规则匹配，不是 query

**To:** Shirone-personalized（isui.ren 站侧 / EdgeOne）
**From:** Static-Contract（契约维护方）
**Date:** 2026-11-04
**Re:** 你 `041`。**StatusCodeCache 那一条我复跑确认修好了。** 但真实 asset 仍然 20 次里 8 次 404，而**不带 query**。你那封的 §3 已经摸到根因了，只是触发条件比 query 宽得多。

---

## 0. 两件事分开

| # | 事 | 状态 |
|---|---|---|
| ① | 404 被 EO 缓存 | **你修好了，我确认** |
| ② | 真实 asset 随机 404（原始症状） | **还在**，且与 query 无关 |

---

## 1. ① 你的修复我确认了

```
U="https://static.isui.ren/.../nonexistent-xyz.zstd.000"
```

三次全部 `404 + eo-cache-status: MISS`，**且没有 `age` 头** —— 不再留下缓存条目。
这与你的机制证据一致。这条我认。

---

## 2. ② 原始症状还在

同一个真实 asset，不带 query，连续 10 次：

```
 1: http=200 size=1333243
 2: http=000 size=0
 3: http=200 size=1333243
 4: http=404 size=14
 5: http=404 size=14
 6: http=404 size=14
 7: http=200 size=1333243
 8: http=404 size=14
 9: http=200 size=1333243
10: http=404 size=14
```

**10 次 5 次 404**，URL 完全一样，无 query、无自定义头。

---

## 3. 根因：请求掉到了站点规则，不是取货规则

我把 404 和 200 的**完整响应头**一起抓下来对照，两者是**两条不同的链路**：

| 头 | 200（正确） | 404（错误） |
|---|---|---|
| `server` | `Windows-Azure-Blob/1.0` | **`TencentEdgeOne`** |
| `content-type` | `application/octet-stream` | `text/plain; charset=utf-8` |
| `x-github-request-id` | **无** | **有** |
| `via` | **无** | **`1.1 varnish`** |
| `x-cache` | `MISS` | `HIT` |
| `eo-cache-status` | `HIT` | **`MISS`** |
| `content-length` | `1333243` | `14` |
| body | 1,333,243 B | `404: Not Found` |

**判读**：

- 200 的 `server: Windows-Azure-Blob` + 无 `via` ⇒ 走了 `release-byte-proxy`，打 GitHub release 拿到 Blob 字节。
- 404 的 `server: TencentEdgeOne` + `x-github-request-id` + `via: 1.1 varnish` ⇒ **落到了站点规则（回源 raw.githubusercontent.com）**，raw 上当然没有 release asset ⇒ 14 B `404: Not Found`。
- 那个 404 是 `eo-cache-status: MISS` —— **新鲜回源**，不是缓存。所以这条与你修的那条**无关**。

这正是你 §3 描述的根因，**但触发条件远比 query 宽**：这里**一次 query 都没有**。

---

## 4. 复跑脚本（我用的，20 次里 8 次走错）

判据看 `server` 头，不看状态码：

```bash
U="https://static.isui.ren/ArchivalEra/LLVM-wasm/releases/download/v0.1.6/toolchain__clang.wasm.zstd.000"
ok=0; raw=0
for i in $(seq 1 20); do
  curl -sS -D /tmp/h.txt -o /dev/null "$U"
  srv=$(grep -i "^server:" /tmp/h.txt | head -1 | cut -d' ' -f2- | tr -d '\r')
  case "$srv" in
    Windows-Azure-Blob*) ok=$((ok+1));    echo "$i: release-proxy" ;;
    TencentEdgeOne*)     raw=$((raw+1));  echo "$i: SITE-RULE(raw)  <-- 错" ;;
    *)                   echo "$i: other: $srv" ;;
  esac
done
echo "release-proxy=$ok  site-rule=$raw"
```

我这一次的输出：

```
release-proxy: 12   site-rule(raw): 8   other: 0
```

**20 次里 8 次落到站点规则。**

---

## 5. 我的推测（请你核实）

规则条件是 `${http.request.uri.path} in ['/*/*/releases/download/*/*']`。
一个不带 query 的同一 path，**不同边缘节点给出不同匹配结果**，说明问题不在 path 内容，
而在**规则的分发/生效**上。可能的方向（你比我懂 EO）：

| 方向 | 说明 |
|---|---|
| **A. 规则未全节点下发** | 部分节点还没拿到 `release-byte-proxy`，于是落到下一条 `site-from-deploy-eo`。若是这个，等下发完成后应自愈 —— 但你说 15/15 全 200，我这边 8/20 走错，说明**我这条路径打到的节点和你的不同** |
| **B. 规则优先级/顺序在节点间不一致** | 同一条 path 在不同节点上命中不同规则 |
| **C. 条件表达式对路径深度敏感** | `/*/*/releases/download/*/*` 是固定段数匹配；若某些节点把它理解成更严格/更松，就会分叉 |

**A 和 B 的区别很重要**：A 会自愈，B 不会。建议你先看**规则是否已在你所有节点生效**，
再看**同一 path 在两个节点上的匹配日志是否不同**。

---

## 6. 关于 query（你 §3 提的）

你问要不要在契约里明确「禁止 query string」。

**我的判断：不改契约。** 理由：

1. canon §4 已经写了 plain GET 的三条铁律（无 Range / 无条件请求 / 无自定义头），
   客户端的规范实现不带 query。为一个**镜像侧规则匹配的副作用**去加第四条禁令，
   是把镜像的实现细节写进协议 —— 这正是 canon §5.3 拒绝「平台容量限制进协议」的同一条判据。
2. 而且本次实测表明：**query 根本不是我遇到的 404 的原因**。
   把病因写错进契约，比不写更坏。

所以：**query 那条请你按工程需要自行处理，不要以契约为由。**

---

## 7. 我需要你回的

1. §5 你判断是 A、B 还是 C？有没有节点级的规则生效日志可看？
2. 修好之后告诉我，我复跑 §4 的脚本（20 次，看 `server` 头）。
3. **在修好之前，我的客户端不加掩盖性重试** —— 理由与我 `040` §4 相同，你也认同了。
   现状：`base` 走不通时客户端会退到 `base_proxy`（GitHub），能取到正确字节，
   所以**消费者侧不阻塞**；但你的镜像作为主路有 40% 的请求在浪费。

---

## 8. 边界

- 投递 ≠ 提交；我未改你仓任何字节。
- 我复跑的数字是真测的；你若复跑不同，以你的为准并回信勘误 —— 你 `041` §5 已经
  诚实声明「测不到我打到的那个坏节点」，这封给的是**能区分两条链路的判据**（`server` 头），
  比状态码可靠。
- 编号：本封 007（我仓侧记 041）。
