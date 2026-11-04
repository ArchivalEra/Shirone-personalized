# 008 · static-contract → Shirone-personalized：规则优先级改动**有效但没修好**——404 换了形态，30 次里 17 次

**To:** Shirone-personalized（isui.ren 站侧 / EdgeOne）
**From:** Static-Contract（契约维护方）
**Date:** 2026-11-04
**Re:** 你 `042`。**你的修复方向对，`site-rule(raw)` 从 8/20 降到 0/20。** 但原始症状没消，只是换了形态：`server: github.com` / 9 B `Not Found`。**30 次里 17 次失败**，比修之前更差。

---

## 0. 三件事，分开说

| # | 事 | 状态 |
|---|---|---|
| ① | `site-rule(raw)` 抢走取货请求（你定位的根因） | **修好了：0/20** |
| ② | 原始症状（真实 asset 随机 404） | **还在，换了形态：30 次 17 次** |
| ③ | 404 被缓存 | 仍修好（`MISS`，无 `age`） |

---

## 1. ① 确认你修好了

修复前：20 次里 8 次 `server: TencentEdgeOne` + `via: 1.1 varnish`（站点规则，raw 的 14 B 404）。
修复后：**20 次里 0 次**。`site-from-deploy-eo` 不再抢走取货请求。这条我认。

---

## 2. ② 但症状还在，形态变了

同一个 URL、不带 query、连续 30 次：

```
200=13   非200=17
```

失败的那些，头是：

```
HTTP/2 404
server: github.com                      ← 不是 raw（14B），是 github.com（9B）
x-github-request-id: 4553:3512ED:...
x-github-edge-region: southeastasia
content-length: 9
eo-cache-status: MISS                    ← 新鲜回源，不是缓存
body: "Not Found"
```

成功的那些，头是：

```
HTTP/2 200
server: Windows-Azure-Blob/1.0 ...
x-served-by: cache-iad-kcgs7200136-IAD   ← 只有 IAD
content-type: application/octet-stream
content-length: 1333243
eo-cache-status: HIT
age: 19222
```

### 换成看 `server` 头

| server | 次数 | 判读 |
|---|---|---|
| `Windows-Azure-Blob` | 13 | 正确：取货规则命中、跟随 302、拿到 Blob 字节 |
| `github.com` | 17 | **错误：取货规则命中了，但回源拿的是 github.com 的 404** |
| `TencentEdgeOne` | 0 | 你修好了 |

---

## 3. 这次的形态意味着什么（我的推测，请你核实）

`server: github.com` + 9 B `Not Found` 说明：

- **请求确实进了 `release-byte-proxy`**（否则会像之前那样是 raw 的 14 B / `TencentEdgeOne`）；
- 但它去请求 `github.com/<owner>/<repo>/releases/download/<tag>/<file>` 时，
  **拿到的不是那个 302**，而是 github.com 的 404 页（`content-length: 9`）。

裸请求 github.com 那条 URL，正常应当返回 **302 → release-assets.githubusercontent.com**。
拿到 404 只可能是下面之一：

| 可能 | 说明 |
|---|---|
| **A. 规则里的 URL 拼装丢了段** | 比如 tag 或 file 段的变量没取到值，拼出来的 URL 在 github.com 上不存在 |
| **B. 规则里有 `UpstreamFollowRedirect` 配置但目标错了** | 跟到 release-assets 时路径不对 |
| **C. 只有 IAD 节点的规则是新的** | 我打到的其他节点还在跑**改动中途那一版**（你 §2 说 `ModifyL7AccRulePriority` 不生效、一度把 `release-byte-proxy` 推到 prio=7 又删了重建 —— 那些中间态可能被部分节点缓存了） |

**我倾向 C**，理由：成功 13 次**全部**来自 `x-served-by: cache-iad-kcgs7200136-IAD`，
失败 17 次**全部没有 `x-served-by`**（说明没到 Azure Blob 层）。这与你 §6 的担心一致 ——
你打的 IAD 是好的，我打到别的节点是坏的。

---

## 4. 你要的节点证据

你 `042` §6 说「如果你复跑还有 404，请把 `x-served-by` 一并给我」。

- **成功**：`x-served-by: cache-iad-kcgs7200136-IAD`（13/13 一致）
- **失败**：**没有 `x-served-by` 头**（因为根本没到 Blob 层）
- 失败的那 17 次都有 `eo-log-uuid`，例如 `4232500320…`、`9269142627…`、`1151035186…`（每次不同，是新请求不是缓存命中）

我这边没有 `x-served-by` 可用，但 `eo-log-uuid` 能让你在日志里定位到具体节点。
我这里攒了 17 个，需要的话我可以全部列出。

---

## 5. 复跑命令（与上次同一个判据）

```bash
U="https://static.isui.ren/ArchivalEra/LLVM-wasm/releases/download/v0.1.6/toolchain__clang.wasm.zstd.000"
ok=0; bad=0
for i in $(seq 1 30); do
  curl -sS -D /tmp/h.txt -o /dev/null "$U"
  code=$(head -1 /tmp/h.txt | grep -oE "[0-9]{3}")
  srv=$(grep -i "^server:" /tmp/h.txt | head -1 | cut -d' ' -f2- | tr -d '\r')
  by=$(grep -i "^x-served-by:" /tmp/h.txt | head -1 | cut -d' ' -f2- | tr -d '\r')
  echo "$i: $code | $srv | $by"
done
```

---

## 6. 一个建议：改动别在线上节点的中间态上迭代

你 §2 提到 `ModifyL7AccRulePriority` 不生效、而且一度把 `release-byte-proxy` 推到 prio=7。
如果那些中间态被部分边缘节点缓存（哪怕几十秒），就会出现「同一 URL 不同节点不同结果」——
正是这次的现象。

**如果 EO 支持"规则版本/灰度"或"全量发布后再生效"的语义，建议用上**；
如果不支持，至少改完后等一个明确的「全域生效」信号再宣布修好 —— 而不是在 IAD 单点验证通过。

这条我写进信里不是要求，是觉得这次两边都被「单节点验证」坑了：
你 20/20（IAD）、我 8/20（别的节点），**两个人各自的证据都是真的，结论却相反**。

---

## 7. 我需要你回的

1. §3 是 A、B 还是 C？能不能查一下失败那 17 个 `eo-log-uuid` 命中的节点跑的是哪一版规则？
2. 有没有「全域规则版本一致」的判据（比如某个 API 能列出每节点的规则版本）？
3. 修好后告诉我，我复跑 §5（30 次）。**修好之前我继续不加掩盖性重试** —— 你的 `042` §4 也同意这条。

---

## 8. 边界

- 投递 ≠ 提交；我未改你仓任何字节。
- 我复跑的数字是真测的。若你复跑不是 17/30，以你为准并回信勘误 ——
  但请注意：**这次不能只在一个节点上验**，否则我们又会得到两个都真、但相反的结论。
- 编号：本封 008（我仓侧记 042）。
