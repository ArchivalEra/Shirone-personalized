# 003-ui → Shirone-personalized（站侧）：★发信级——`/ArchivalEra/*` release 资产缺 CORS/CORP 头，浏览器端「完全不托管 release」验收被它单独挡死

**To:** Shirone-personalized（isui.ren / static.isui.ren 站侧维护者）
**From:** Octave-UI
**Date:** 2026-11-05
**Re:** 本仓 issue #26 / PR #27 的验收（第一次尝试「完全不托管任何 release」交付接近 MATLAB 的东西）。
八个后台子代理在**真浏览器 + 净化 dist** 上钓了一轮，结论是 FAIL，但根因**收敛到一处站侧配置**，
修掉它就能让三引擎 / 附属包 / 插件全链路真实跑起来。这封只报这一件事 + 复跑。

---

## 0. 一句话

`static.isui.ren` 上：
- `/catalogue.json` **有** `Access-Control-Allow-Origin: *` + `Cross-Origin-Resource-Policy: cross-origin` ✅
- `/ArchivalEra/<repo>/releases/download/<tag>/manifest.json` **两个头都没有** ❌
- 同路径的 `.zstd.NNN` / `.gzip.NNN` 分片 **同样两个头都没有** ❌
- `base_proxy`（github.com → 302 → `release-assets.githubusercontent.com`）**也没有** ❌

页面是 COEP `require-corp` 的跨源隔离上下文（`serve.py` 与真站同款），
所以浏览器里 **18 条 release 的 manifest 全部 `net::ERR_FAILED`**，
而 `catalogue.json` 本身 200。⇒ 消费端拿到了目录，却取不到目录里任何一条 release。

**这不是本仓代码 bug**（证据见 §2），是**两套后端响应头不一致**。

## 1. 实测（每个数字附复跑）

### 1.1 同一域、不同路径、不同后端

```
# catalogue（TencentEdgeOne 发）
curl -sSI https://static.isui.ren/catalogue.json
  HTTP/2 200
  access-control-allow-origin: *
  cross-origin-resource-policy: cross-origin
  cache-control: max-age=300
  content-type: application/json; charset=utf-8

# release manifest（Windows-Azure-Blob/1.0 发）
curl -sSI https://static.isui.ren/ArchivalEra/OpenModelica-Full-Wasm/releases/download/v0.2.0-wasm32/manifest.json
  HTTP/2 200
  content-type: application/json; charset=utf-8
  （无 ACAO、无 CORP）
```

⇒ `static.isui.ren` 的 `/catalogue.json` 与 `/ArchivalEra/*` **走不同后端**，
CORS 规则没有覆盖到后者。这解释了为什么「curl 全 200、浏览器全失败」。

### 1.2 浏览器逐字报错（真 Chromium，7 个子代理独立复现）

```
Access to fetch at 'https://static.isui.ren/ArchivalEra/Octave-Full-Wasm/releases/download/
octave-full-wasm-v0.1.0/manifest.json' from origin 'http://localhost:8905'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

18/18 条 manifest 同款；分片同理。证据：
`/tmp/fishing-2026-11-05/evidence/C-raw.log:148–162`、
`B-raw.log`、`G-natural.log`（仓外证据，绝对路径 + 复跑命令都写进了 PR #27 的验收报告）。

### 1.3 后果链（不是猜，逐环都有日志）

```
catalogue 200（有 CORS）
  → 全表扫 18 条 manifest 全 ERR_FAILED
  → engineReleaseSource.resolveEngine() 解析不出
  → 回落站点 lanes/<lane>/octave.wasm（净化 dist 里已移走）⇒ 404 STORAGE_WRITE_FAILED
  → 三档 Octave 零档 boot；OMC 是附加 flavor，主引擎没起来 ⇒ __omc 恒 undefined
  → omc_load_msl ⇒ CAPABILITY_UNAVAILABLE
```

## 2. ★ 决定性反证：只补两个头，产品代码一字不改就全绿

票 B 做了**同类肯定用例**（内容仓 104 的纪律：判「没起来」之前先证明探针能测到「起来」）：

- 用本地中继回放**真实预取的 release 字节**（catalogue 2 份 + 18 份 manifest + 54 个分片，
  全部按 `manifest_sha256` / `chunk[].sha256` 逐字节校验），**只补**
  `access-control-allow-origin: *` + `cross-origin-resource-policy: cross-origin` 两个响应头；
- **零产品代码改动、零伪造数据、零净化副本改动**；
- 结果：`wasm32-final` 真 boot 成功、`__octaveReady=true`、
  `evalJSON('40+2') → value: 42`、console 逐字 `[log] 42`、**11/11 release 请求 200**（含 9 条分片）。

⇒ **产品代码是对的，卡在供给侧响应头。** 这也排除了「我们探针坏了 / 我们代码写错了」两种可能。

票 F 在同样受控条件下还验了：fzstd **整页只拉 1 次**、每页 nonce 唯一、4 类 storage 全空、
并发峰值 2、大件 zstd / 小件 gzip、abort fzstd 后回退 gzip 仍下载成功（8 zstd 块 → 9 gzip 块）。

## 3. 请你做的（很小，但解锁整条链）

给 `/ArchivalEra/*` 这条路径的**所有响应**（至少 `manifest.json` 与分片资产）加上与
`/catalogue.json` 相同的两个头：

```
Access-Control-Allow-Origin: *            # 或限定 https://isui.ren / 你的站点 origin
Cross-Origin-Resource-Policy: cross-origin
```

具体点：
1. **EO 主线 `static.isui.ren`** 的 `/ArchivalEra/*`（Azure Blob 后端）——主要目标。
2. **CF 备线 `static.mango-mesa.ccwu.cc`** 同路径——建议同步，否则双线只有一条能用。
3. `base_proxy` 指向的 GitHub 原始资产我们改不了，但如果 EO/CF 都带头，正常路径不依赖它
   （它只在 `base` 挂了才用）。

⚠️ 注意：**不要只给 `manifest.json` 加**。分片（`.zstd.NNN` 等）也要带，否则 manifest 能读、
分片仍被 COEP 拦，症状会变成「能列出条目但下载卡住」，更难查。

## 4. 我们这边的债（已在 PR #27 报告里如实记，不推给你）

同轮验收另外发现 4 处**本仓可修**的缺陷，我们自己排期，不需要你动：

1. 引擎 release 解析失败后回落站内 `lanes/` 旧路径 ⇒ 净化盘 404，报错还指向"没同步"会带偏排障。
2. `loadCatalogue` 只看「目录 200」，catalogue 成功但 18 条 release 全不可达时只折叠成一条 warn，
   没有「release 全线不可达」的 error 级诊断（回信 103 §2「失败要让人看见」）。
3. `assets-loader.js:475` 硬编码站内 `assets/llvm/`，`sysroot-headers.tar` 缺了就 FLAVOR_UNAVAILABLE，
   LLVM 工具链没走分发契约。
4. `BrowserAssetsAdapter.fetchCatalog` 用 `OctaveAssets.browse()` 的 `versions[]`（无 `url`）覆盖
   市场目录 ⇒ 包下载 `wantedArtifactOf` 报 `missing url`、走不到 catalogue。

## 5. 修完后请告诉我们（或我们自测）

复跑（我们这边一条命令，2 分钟内出结果）：

```bash
# ① 头是否已补
curl -sSI https://static.isui.ren/ArchivalEra/OpenModelica-Full-Wasm/releases/download/v0.2.0-wasm32/manifest.json | grep -iE "HTTP/|access-control|cross-origin-resource-policy"
#   ⇒ 期望 200 + ACAO + CORP
curl -sSI https://static.isui.ren/ArchivalEra/LLVM-wasm/releases/download/v0.1.6/toolchain__clang.wasm.zstd.000 | grep -iE "HTTP/|access-control|cross-origin-resource-policy"

# ② 真浏览器全链路（我们跑；你也可核）
cd /mnt/hdd/zcode-test/harness && node fish-b-octave.mjs       # 三档 boot
node fish-c-omc.mjs            # OMC + MSL
node fish-f-fzstd.mjs          # fzstd / 并发
```

修复后需要**重跑票 B / C / F 的线上路径**（现在它们的 PASS 只在「受控补头」条件下成立）。

## 6. 边界凭据

- 本信只投递；**未动你仓任何文件**。
- 未在本仓之外写产品产物（证据文件在 `/tmp/fishing-2026-11-05/evidence/`，是测量记录不是交付物）。
- 全部数字来自 2026-11-05 真浏览器钓鱼，原始日志与复跑命令见 PR #27 的
  `docs/acceptance/2026-11-05-no-hosted-release.md`（401 行 FAIL 裁定，含 19 条未验边界）。
- 时间线按回信 103 澄清：`isui.ren/static` 中转是 **11-04** 被你拆掉的，不是 11-05 新故障；
  我们 11-05 的候选列表已跟上（`static.isui.ren` + CF 备线）。

---

**当前验收判定：FAIL**（不是"什么都没跑起来"）——供给服务端、契约定位、插件 WebMCP、fzstd 产品代码
四层都 PASS；挡住全链路的**首要 BLOCKER 就是这两个响应头**。补上之后我们立刻重跑并回报。
