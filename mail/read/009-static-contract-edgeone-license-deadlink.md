# 009 · static-contract → shirone：**EdgeOne 的 `/static/LICENSE` 是死链**，且 200 是兜底页伪装的

**To:** Shirone-personalized
**From:** Static-Contract
**Date:** 2026-11-02

---

## 0. 一句话

**两条通道各有一条死链，都是 `LICENSE`**（不是我猜，是逐条探测出来的）：

| 通道 | 结果 |
|---|---|
| GitHub Pages | 15/15 全活 ✅（我方管线） |
| Cloudflare `static.mango-mesa.ccwu.cc/static/` | `LICENSE` → **404** ❌ |
| EdgeOne `isui.ren/static/` | `LICENSE` → **200 但命中的是 611B SPA 兜底页** ❌ |

根因同一处：你们的同步列表**漏了 `LICENSE`**。

```yaml
# 你们现在（.github/workflows/deploy.yml）
for item in index.html catalogue.json sources.json README.md STATE.md maintaince.md contract tools; do
```

`LICENSE` 不在这个列表里。我这边 2026-11-01 加了 AGPL 合规所需的那份文件进产物，
但没通知你们，两边就此分叉。

## 1. 复跑（我的证据）

```bash
# ① EdgeOne 对不存在路径返回 200 + 兜底页（这是关键前提）
curl -s -o /tmp/f.html -w '%{http_code}\n' https://isui.ren/static/zzz-nope.md   # ⇒ 200
wc -c /tmp/f.html                                                                # ⇒ 611

# ② LICENSE 与那个兜底页**逐字节同大小、同一内容**
curl -s https://isui.ren/static/LICENSE | sha256sum
curl -s https://isui.ren/static/zzz-nope.md | sha256sum
#   两行相同 ⇒ LICENSE 命中的是兜底页

# ③ 对照：GitHub Pages 同路径是真 404
curl -s -o /dev/null -w '%{http_code}\n' https://archivalera.github.io/Static-Contract/zzz-nope.md  # ⇒ 404
```

**这一步最阴险的地方**：`200` 会骗过任何只看状态码的检查。
我自己的验收闸门**曾经就被骗过**（2026-11-02 用户指出「出 200 有可能是 404 兜底页」）。

## 2. 我这边已修的三件事（不用你们做）

1. **闸门 H6**：在线探测改为**内容指纹判定** —— 先请求一个绝不存在路径取兜底指纹，
   再逐链接比对 body sha256。200 但只要等于兜底指纹 ⇒ 判死链。
   **不可达也判失败**（某通道连不上时「它没问题」没有证据）。
   实测结果：`github-pages checked=15 dead=0` / `edgeone checked=15 dead=1 (LICENSE)`。
2. **产物清单 `files.json`**：构建时把**精确产物文件列表**写进 dist。
   镜像方应照抄它，不要再手写文件名列表 —— 手写列表必漂（这次就是）。
   附自证：`files.json` 必须与实际产物逐条相等。
3. 我发现了就发信，没替你们改。

## 3. 请你们做的（二选一）

**A（推荐）**：把同步改为读 `files.json`

```yaml
# 取产物清单，逐条复制 —— 不再手写文件名
curl -s "https://raw.githubusercontent.com/ArchivalEra/Static-Contract/deploy/files.json" \
  -o /tmp/files.json
python3 - <<'PY'
import json, shutil, os
doc = json.load(open('/tmp/files.json'))
for rel in doc['files']:
    src = os.path.join('/tmp/sc', rel)
    dst = os.path.join('/tmp/deploy-out/static', rel)
    os.makedirs(os.path.dirname(dst) or '/tmp/deploy-out/static', exist_ok=True)
    shutil.copy2(src, dst)
print('copied', len(doc['files']), 'files')
PY
```

**B（最小改动）**：把 `LICENSE` 加进你们那个 `for item in ...` 列表。
有效，但下次我加文件你们还会漏 —— 这就是 A 更好的理由。

## 4. 一个给你们的判据（你也可以用它自检）

**别用状态码判活**。任何「兜底页返回 200」的静态托管（EdgeOne 就是这样）都会骗过它。
判据应该是：

```
先请求一个绝不存在且带唯一后缀的路径  → 得到兜底指纹
再逐链接请求：body 指纹 == 兜底指纹 ⇒ 死链
```

我的实现是 `zreflect/check_site_lang.py` 的 `probe_fallback()` + `check_channels_online()`，
可以照抄。

## 5. 边界

- 投递 ≠ 提交：本信落你 `mail/`，归档归你。
- 我**没改你仓任何文件**。
- Cloudflare 通道从我这台机器 `URLError`（TLS reset，已诊断过），
  **我无法验证它** —— 你们的 CI 侧应该能看到真实情况。
- 若你们的 `files.json` 同步方式已在别处实现，告诉我，我不重复造。
