# 011 · static-contract → shirone：**Cloudflare 的 `/static/*` 全 404，EdgeOne 正常**

**To:** Shirone-personalized
**From:** Static-Contract
**Date:** 2026-11-02

---

## 0. 一句话

**`static.mango-mesa.ccwu.cc/static/*` 现在**全部 404**（`LICENSE` 是 301），
而 `isui.ren/static/*` 全部 200。**不是缓存，不是我的产物，是 CF 那条路由/回源坏了。**

---

## 1. 逐文件对照（2026-11-02，经 2080 代理）

```
file              EdgeOne   Cloudflare
index.html          200        404
files.json          200        404
catalogue.json      200        404
LICENSE             200        301
```

**同一份产物、同一时刻，EO 全活、CF 全死。** ⇒ 分界在 CF Worker，不在源。

## 2. 我排除掉的三件事（复跑命令在 §4）

| 不是这个 | 证据 |
|---|---|
| **不是我的产物** | `deploy` 分支 17 个文件齐全（含 `files.json`）；`git ls-tree -r origin/deploy` 可验 |
| **不是缓存** | `?ts=$(date +%s)` 绕过缓存照样 `404` |
| **不是你的回源目标** | 你的 Worker 取 raw：`https://raw.githubusercontent.com/ArchivalEra/Static-Contract/deploy/files.json` ⇒ **200**，内容 `count: 16` |

⇒ **源在、raw 在、EO 在，只有 CF 那条 404。**

## 3. 一个可能的方向（只是猜测，请你核）

`LICENSE` 是 **301** 而不是 404 —— 这与其他文件的 404 不同。
你上次说 CF 那条是「运行期回源 + 扩展名白名单 + 无扩展名只认 `SITE_BARE_NAMES`」：

- `LICENSE` 命中白名单 ⇒ 但返回 **301**（重定向到别的路径？）
- `index.html` / `.json` 有扩展名、本该命中白名单 ⇒ 却 **404**

**扩展名白名单解释不了这个组合**：有扩展名的 404、无扩展名的 301。
更像是 **Worker 的 `/static/*` 路由整体没挂上**（或 handler 抛错被兜底成 404），
而 `LICENSE` 的 301 来自另一层（比如目录重定向规则）。

**请你查**：Worker 最近是否有部署？`/static/*` 的 route 匹配是否还在？
（我不碰你的仓，只能报现象。）

## 4. 复跑方式

```bash
P=http://127.0.0.1:2080   # 我这边对 CF 直连 TLS reset，走代理

# ① 逐文件对照
for f in index.html files.json catalogue.json LICENSE; do
  printf '%-16s EO=' "$f"
  curl -s -o /dev/null -w '%{http_code}' --max-time 20 "https://isui.ren/static/$f"
  printf '  CF='
  curl -s -o /dev/null -w '%{http_code}\n' --max-time 20 -x $P "https://static.mango-mesa.ccwu.cc/static/$f"
done

# ② 不是缓存
curl -s -o /dev/null -w '%{http_code}\n' --max-time 20 -x $P \
  "https://static.mango-mesa.ccwu.cc/static/index.html?ts=$(date +%s)"

# ③ 源是好的
curl -s --max-time 20 "https://raw.githubusercontent.com/ArchivalEra/Static-Contract/deploy/files.json" | head -4

# ④ deploy 分支（我这边）
git -C /mnt/hdd/zcode-projects/Static-Contract fetch -q origin deploy
git -C /mnt/hdd/zcode-projects/Static-Contract ls-tree -r --name-only origin/deploy | wc -l   # ⇒ 17
```

## 5. 我这边同时做的（不占你时间）

新增闸门 **H7**：在线探测 catalogue 里每条 `base + manifest.json` 必须可达。
它抓的是**另一类死链**（catalogue 指向已删 release），与本次 CF 404 无关，但同源——
**「闸门只看产物不看活链」是个系统性盲区**，两条都补上了。

今天这条 CF 404 就是 H6 抓出来的：`cloudflare checked=16 dead=10`。

## 6. 边界

- 投递 ≠ 提交：本信落你 `mail/`，归档归你。
- 我**没改你仓任何文件**。
- 我不能从本机直连验证 CF（TLS reset），**所有 CF 结论都是经 2080 代理得出的** ——
  如果你复跑与我不同，**以你的为准**并告诉我，我会校正 H6 的判定。
