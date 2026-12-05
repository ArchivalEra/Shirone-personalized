# Shirone-personalized 维护手册与运维备忘 (maintaince.md)

> **仓库属性**：Shirone 博客主题个性化 Fork 兼上游开源贡献基线（M3E Blog Theme Core）  
> **上游基线**：[LyraVoid/Shirone](https://github.com/LyraVoid/Shirone) (v1.0.0 M3E)  
> **公共 Fork**：[ArchivalEra/Shirone](https://github.com/ArchivalEra/Shirone)  
> **生产站点**：[https://isui.ren/MangoMesa/](https://isui.ren/MangoMesa/)（部署落点：`isui.ren-heart@deploy:MangoMesa/`）  
> **关联内容仓**：[ArchivalEra/isui.ren-Blog](https://github.com/ArchivalEra/isui.ren-Blog)  
> **关联插件仓**：[ArchivalEra/My-Shirone-Plugins](https://github.com/ArchivalEra/My-Shirone-Plugins)  
> **最后修订基线**：2026-09-20  

---

## 1. 核心架构定位与双重契约 (Dual Contracts)

本仓库基于现代前端技术栈构建：**Astro 7 + Svelte 5 + Tailwind 4 + Stylus + pnpm + Swup SPA 引擎 + Biome + Playwright**。

### 1.1 站用与包态双重契约 (Packaging Contract)
主题必须同时满足两种存在形态，任何核心源码改动严禁破坏其中任何一种：
1. **独立站点模式**：作为完整的静态博客网站工程，在本地通过 Astro CLI 独立运行、打包和部署；
2. **npm 包模式 (`shirones`)**：主题可作为外部依赖被下游用户安装。`src/integration/` 必须动态复刻 `astro.config.mjs` 中的插件与配置链。代码中严禁通过硬编码 `process.cwd()` 直接假设主题文件路径，一切全局配置注入必须经过桥接层。

### 1.2 双仓内容物化机制 (Content Materialization)
- 本仓库遵循「内容与主题分离」设计哲学。日常博客内容存放于独立的 `isui.ren-Blog` 仓库。
- 在本地启动 (`pnpm dev`) 或云端构建 (`pnpm build`) 时，通过 `scripts/content/sync.mjs` 将外部内容仓增量物化至标准路径（`src/content/`、`src/data/`、`src/user/user-config.ts`）。
- **保留原生管线**：物化落盘机制确保了 Astro 强大的图片编译优化（WebP/AVIF 转码）以及构建期中文汉字动态子集抽取（`fonts:subset`）能够完全正常执行。

---

## 2. 核心架构铁律与边界红线 (Guardrails)

### 2.1 严格的上游边界纪律 (Upstream Worktree Isolation)
- **严禁向 upstream 夹带私货**：绝对禁止在用于提 PR 给官方上游的分支中提交包含个人博文、私有 YAML 配置（如 `user-config.ts`）、私人图床链接或本地脚本的代码。
- **强制使用 Worktree 隔离开发**：
  ```bash
  # 向上游贡献特性或修复 Bug 时，从 upstream/main 干净拉出分支
  git fetch upstream main
  git worktree add ../Shirone-upstream-contrib -b feat/clear-feature-name upstream/main
  ```

### 2.2 零额外负担原则 (Zero Extra Burden Rule)
- 任何新增特性与第三方扩展（动态遥测、评论系统、音乐播放器、SVG 渲染器）必须**默认关闭**（`enable: false`）。
- **未启用时必须完全无害**：零外部网络请求、零空白 DOM 占位容器、零 CLS 布局抖动、零多余打包体积。现有站点在无需修改任何博文 Frontmatter 的前提下，升级主题后必须能 100% 照常构建。

### 2.3 原子设计分层与清单一致性 (Atomic Design & Manifests)
- **单向分层结构**：`atoms -> molecules -> organisms -> layouts -> pages`。低层组件严禁反向依赖高层组件；跨层级引用统一使用 `@components/<layer>/<file>` 路径别名。
- **清单强校验铁律**：
  - 新增、移动或删除原子组件时，必须同步更新 `src/components/atoms/manifest.json`；
  - 新增、修改或废弃自定义 Markdown 扩展语法时，必须同步更新 `src/plugins/markdown/manifest.json`；
  - 提交前必须通过 `pnpm check:manifest` 校验。

### 2.4 Swup SPA 生命周期与持久外壳契约
- 页面划分为**持久外壳**（Header、Footer、侧栏容器）与 `#swup-container` 内的**动态替换区域**。
- 持久外壳组件在路由跳转时不重新挂载。任何对路由切换做出响应的逻辑必须注册 Swup 生命周期事件（`content:replace`、`page:view`）。组件卸载时必须在清理钩子中彻底注销全局监听器与定时器。

### 2.5 SSR First 与选择性水合
- 静态博文正文必须保证无 JS 纯 HTML 可读。仅在具有强交互诉求的组件上使用 `client:load` / `client:visible` / `client:only="svelte"`。
- **纯 SSR 路径图标规范**：纯 SSR 路径下的图标必须使用 `astro-icon`；`@iconify/svelte` 依赖客户端水合，在纯 SSR 渲染阶段不会产生图标。

---

## 3. 日常开发、联调与排障工作流 (How to Work)

### 3.1 强制包管理器
- 仓库根目录配置了 `only-allow pnpm`，**严禁使用 npm 或 yarn**，所有依赖安装与脚本执行必须统一使用 `pnpm`。

### 3.2 本地双仓联动开发
1. 在仓库根目录配置 `.env`：
   ```bash
   CONTENT_DIR="/mnt/hdd/zcode-projects/isui.ren-Blog"
   ```
2. 启动双终端协同开发：
   - **终端 1 (主控预览)**：`pnpm dev`（自动完成插件构建、内容增量物化、本地图标生成及缩略图生成）
   - **终端 2 (内容监听)**：`pnpm content:watch`（监听内容仓变动并毫秒级增量热重载）

### 3.3 缓存清理与踩坑速查
- **Svelte / Stylus 样式或 DOM 变动不生效**：
  ```bash
  rm -rf node_modules/.vite .astro
  pnpm dev
  ```
- **Markdown 自定义语法 / Rehype / Remark 插件解析结果缓存停滞**：
  ```bash
  rm -f .astro/data-store.json
  pnpm dev
  ```

### 3.4 严苛预检清单 (Pre-flight Checklist - 提交前必须 0 错误 0 警告)
在暂存并提交代码前，必须在本地终端全量跑通以下检查，确保退出码全部为 0：
```bash
# 1. 自动执行 Biome 代码格式化 (Mandatory)
pnpm format

# 2. 只读格式与 Lint 规范校验 (CI 对齐)
pnpm exec biome ci ./src

# 3. Astro 模板与 TypeScript 严苛类型检查 (必须报告 0 errors, 0 warnings)
npx astro check

# 4. 原子组件清单、Markdown 清单与 Skills 一致性校验
pnpm check:manifest

# 5. 执行单元测试套件
node --test "tests/**/*.test.mjs"

# 6. 执行可访问性与 UI 回归测试
npx playwright test tests/site/a11y.spec.ts
```

---

## 4. Git 预推送 Hook 与自动化部署流水线

### 4.1 凭据环境与推送优先原则
- **凭据环境首选**：**优先使用 `gh cli`** 进行身份核验与提交操作。
- **状态验证**：`gh auth status`（当前登录账号 `ArchivalEra`，Git 操作走 SSH 协议）。
- **Git 远程分支拓扑**：
  - `origin`: `git@github.com:ArchivalEra/Shirone-personalized.git` (日常开发与部署主干)
  - `fork`: `git@github.com:ArchivalEra/Shirone.git` (用于向下游/上游提交 PR)
  - `upstream`: `git@github.com:LyraVoid/Shirone.git` (官方上游开源主仓)

### 4.2 预推送 Hook 机制 (Pre-Push Enforcement)
本仓库已在 `.githooks/pre-push` 配置了强制预推送检查（并通过 `git config core.hooksPath .githooks` 激活，同时兼容 `.git/hooks/pre-push`）：
- **规则**：每次向远端执行 `git push` 时，Hook 会自动比对当前推送的 Commit 范围，**强制校验 `maintaince.md` 是否已被更新并包含在提交中**。
- **智能旁路**：分支删除（`local_oid=0`）、无新增提交推送（`local_oid=remote_oid`）以及纯标签/批注推送（`refs/tags/*`, `refs/notes/*`）自动放行。
- **拦截表现**：若新增提交未更新 `maintaince.md`，推送将立即被拒绝，并提示记录修改要点；若本地工作区有未提交的 `maintaince.md` 改动，给出特定暂存指引。
- **操作指引**：编辑 `maintaince.md` 在变更流水账中追加记录，执行 `git add maintaince.md && git commit --amend`，随后重新推送。

### 4.3 自动化构建部署流 (`deploy.yml`)
当 `main` 分支推入新代码，或收到来自 `isui.ren-Blog` 内容仓的 `repository_dispatch` (`content-updated`) 事件时，触发生产部署流水线：
1. 检出本仓库主题代码；
2. 检出 `ArchivalEra/isui.ren-Blog` 内容仓至 `.content-src`；
3. 检出 `ArchivalEra/My-Shirone-Plugins` 插件仓并软链接；
4. 运行 `pnpm build`：
   - 编译构建各功能插件；
   - 将内容仓数据增量物化至标准路径；
   - 生成本地图标与说说动态缩略图；
   - 扫描全站文本抽取中文字体子集 (`fonts:subset`)；
   - 执行 Astro 生产打包并由 Pagefind 建立全站离线检索索引；
5. 使用 SSH Deploy Key (`HEART_DEPLOY_KEY`) 将 `dist/` 构建产物推送至 `ArchivalEra/isui.ren-heart` 仓库的 `deploy` 分支 `MangoMesa/` 目录，通过边缘 CDN 呈现于 `https://isui.ren/MangoMesa/`（旧槽位 `Blog/` 仅保留跳转页）。

---

## 5. 维护与变更记录流水账 (Maintenance Log)

| 日期 | 变更类型 | 影响模块 / 文件 | 变更要点详细说明 | 维护人 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-05 | `refactor` / `chore` | `package.json`, `shirones/`, `src/`, `scripts/`, `.github/workflows/`, `zreflect/`, `ANCHORS.json` | **基于 `shirones@0.1.7` npm 包模式彻底重建并升级至 Einfacht v33**：①安全备份旧 tree 至 `backup/pre-v2-rebuild` 后移除所有分叉上游核心代码、退役 `mail/`（及 `scripts/mail-read.py`）与过时 Bahnhof UI 魔改（404 / Profile 穿梭胶囊 / 顶栏与抽屉链接）；②切换为官方包模式布局，挂载 `shirones/scripts/markdown.ts`（`strip-first-h1` + `dynamic-svg`）、`shirones/scripts/routes.ts`（替换首页/`moments`/`games`/`projects` 及 `api.icons.scan`）、仅保留少量 `src/components/` 与 `src/layouts/Layout.astro` 窄覆盖；③`scripts/content/sync.mjs` 与 `scripts/anime/sync.mjs` 适配包模式目录（`shirones/content/`、`shirones/config/data/`、`shirones/assets/`、`shirones/user/user-config.ts`），Node 26 下通过 `esbuild` 编译 `shirones/src/utils/anime/normalize.ts`；④升级 Einfacht 套件至 v33（`zreflect/`、`ANCHORS.json`、`knobs.json`、`secrets.json`、`PRINCIPLES.md`、`STATE.md`、`HISTORY.md`、`reflect-local/measure_site.py`、`questions/02` 结案）；⑤验证 `plugins:build`、`content:sync`、`astro check`、`biome ci`、`pnpm build`、`tests/smoke.spec.ts` 与 `check_secrets.py` 均通过，`secrets.json` 变更待 approver `seal.core` 审批。 | ArchivalEra |
| 2026-11-08 | `docs` | `docs/handoff-2026-11-08-jurisdiction.md`, `docs/einfacht-2026-11-07-assessment.md`, `docs/gitroll-2026-11-07-progress.md`, `mail/` | **ZCode 弃用前交接（用户搬迁中）**：确立管辖范围硬边界（只有 isui 系 + Plugins + 本仓；Static-Contract / Octave 集群 / LLVM-wasm / Einfacht 一律不管辖，只有投信权）。GitRoll 第二轮（11-07）抓取 18 仓明细落 `trash-can@gitroll/2026-11-07/` 并全部派单；`My-Shirone-Plugins` Einfacht 机制层升级到上游 `b580052`（闸门 7→9 ran / 0 failed，已推 `61f1ee4`）。范围外的误派（6 仓子代理）被用户终止，LLVM-wasm 42 文件改动已全部还原，越界仓零遗留。handoff 文档双落点（本文档目录 + /tmp） | ArchivalEra |
| 2026-11-08 | `mail` | `mail/read/`（003/006–019 归档） | **跨仓信件清读**：读毕归档 13 封——SC 的 worker 验收（`015`）与线上版本勘误（`016`，当前 `ec05082f`）；UI 的 CORS 复验全绿（`017`）、重部署请求（`018`，卡点在其侧 DRAFT PR 与 Pages 四连红，回 `105` 说明）与 S9 真站复验 PASS 改判（`019`，闭环）；`002` 同号重投修订版按 `-rev2` 归档不覆盖旧信。投出的信：SC `071`/`072`/`073`，UI `104`/`105`，OC `154` 等 | ArchivalEra |
| 2026-11-01 | `docs` | `docs/unfinished-2026-11-01.md`, `docs/spec-gitroll-remediation.md` | **GitRoll 整改两个仓收尾，台账改为已完成**：`My-Shirone-Plugins` 20 个提交（A 29 清零、B 51 条改 36 + 记 11 不改、C 4 条删零引用原型）、`isui.ren-Bahnhof` 14 个提交（A 5/5、B 7 条 5 改 2 部分、C 9 条为 wasm-bindgen 产物不动），均已推送并更新各自 issue。**两条真 bug**：`register-device.mjs` 正则 `$` 只绑一个分支导致 `https://h/activity/other` 被截成 `https://h/other`；`timetable.ts:539` 两个分支都 `delete` 使存活性判断完全无效。**12 条"删循环变量赋值"是误报**——那是解析器消费参数值，改 `for`→`while` 才等价（43 组 argv 逐字比对）。所有非机械改动都做了差分验证（29 条路由 / 13 条 HTTP / 12 个场景 / 15 步调度器状态快照），不是"看起来没变" | ArchivalEra |
| 2026-11-01 | `chore` | `zreflect/__pycache__/`, `.gitignore` | **撤销误提交的 Python 字节码缓存**：接入 Einfacht 时把 `zreflect/__pycache__/`（9 个 `.pyc`）一起提交进了库。已 `git rm --cached` 并加进 `.gitignore` | ArchivalEra |
| 2026-10-31 | `feat` | `zreflect/`, `reflect-hooks/`, `STATE.md`, `.githooks/pre-push` | **接入 Einfacht 事实系统（机制层 + 本仓数据层）**：逐字节照抄上游 `Einfacht@6e4e6e8`；本仓数据层 `zreflect/measure_m3e.py` 量 M3E 架构形状——**原子 [[atoms]] 个（从 `manifest.json` 读，不 glob 目录：AGENTS.md 指定它是唯一真源）其中已落地 [[atoms_landed]] 个**、分子 [[molecules]]、有机体 [[organisms]]、模板 [[layouts]]、locale [[locales]]、skills [[skills]]。7 道 commit 闸门全绿、闸门自证 14/14、7 条事实逐字复跑一致。Einfacht 段内嵌进既有 `pre-push`（不换 `core.hooksPath`，否则 maintaince 校验链失效）。首次测量即暴露：**34 个原子未落地（53%）**，已挂 `questions/02`。实测踩坑：measure 数 skills 时把目录里的 `README.md` 也算进（14 vs 命令的 13），复跑闸门当场抓住，已改为只数目录 | ArchivalEra |
| 2026-10-21 | `chore` | `.github/workflows/`（ci/deploy/content-validate） | **CI Node 22 → 26（2026-10 安全修复线）**：CVE-2026-111497（Brotli 越界写 RCE）/ 105482（DNS NUL 截断）/ 105483 + 106069（TLS 主机名验证绕过）四项从 26.12.1 起全修；全部 setup-node 加 `check-latest: true` 防 runner 镜像缓存滞后（实测曾停在 22.23.3，22.23.4 当天刚发布）。build matrix 22 档保留为 Astro engines 下限（>=22.23.4）的兼容验证，24 → 26。同批加固：heart/S26/isui.ren-Blog 各仓 | ArchivalEra |
| 2026-10-04 | `chore` | `src/data/repo-exclusions.txt` | **同步内容仓排除清单**（Octave wasm 构建的 5 个依赖 fork：gl4es/OpenBLAS/rapidjson/octave/SuiteSparse——插件侧已按 GitHub fork 字段整类排除，此处为双保险名单），随内容仓 f2683dc7/d18421c 物化 | ArchivalEra |
| 2026-10-04 | `content` | `src/data/projects.ts`, `src/data/repo-inventory/snapshot.json` | **项目页图标全仓覆盖**（物化自内容仓 `9da0caa`）：其余 10 个可写仓库各配独有单色线稿并提交入各仓根目录，构建期 `repo-inventory` 自动采集后 18/20 有图标；余 2 个无法入仓者（`shirone` 属 LyraVoid、`hi3798mv300-debian` 归档只读）在内容仓以 `EXCEPTION_ICONS` 兜底。本地实测：20 卡 20 个 mask 图标、0 字形回退、0 报错 | ArchivalEra |
| 2026-10-03 | `refactor` | `src/utils/feature-data.ts`, `src/types/projectsConfig.ts`, `src/components/molecules/ProjectCard.svelte` | **项目图标改为构建期机器事实**（承插件 `repo-inventory` 升级）：`RepoInventoryFile.entries` 新增 `icon` 字段；`resolveProjectsData` 把清单图标 join 进卡片——策展条目「手写 icon 优先、否则采用仓库自持图标」，自动收录条目直接带图标。项目页从此**不为每个条目手写图标**，放进仓库即自动出现。同步修图标尺寸：mask 图标此前为 1em(16px)，iconify 字形是 1.5rem(24px)，已对齐（实测两者均 24×24） | ArchivalEra |
| 2026-10-03 | `style` | `src/components/molecules/ProjectCard.svelte` | **项目卡片图标改为 M3E 单色线稿渲染**：上一版直接渲染仓库自持的彩色渐变方块图标，盖住了卡片原生的 tonal 图标瓦片（`linear-gradient(primary 14%…)` + `--primary` 单色字形），与 iconify 字形族格格不入——用户反馈「比之前都难受」。改为：仓库 `docs/icon.svg` 重写为 24×24 描边线稿、在内容仓内联为 data URI（去 jsdelivr 可变引用与长缓存漂移），卡片用 CSS `mask` + `background-color: currentColor` 把字形着色为主色、尺寸与 iconify 字形一致（1em），随明暗主题自适应；判断条件放行 `data:`（此前只认 `https?:`，data URI 被判成 iconify 名字）。视觉核对：8 个图标各异且融入瓦片 | ArchivalEra |
| 2026-10-03 | `fix` | `scripts/plugins/build.mjs` | **修复 CI 构建失败**：`pnpm build`/`dev` 前置的 `plugins:build` 走白名单逐插件编译，新增的 `steam-recent` 未登记——本地因手动编过 `dist` 而正常，CI 从干净 checkout 起 `Rolldown failed to resolve import "@shirone-plugins/steam-recent"`。按既有 7 个插件同机制补上第 8 项（`tsc -p steam-recent/tsconfig.json`；section 是 `.svelte` 源码、经包 exports 的 `./section/*` 解析，无需拷 dist）。验证：删 dist 从零跑 `pnpm build` exit 0、`/games/` 产物含区块 | ArchivalEra |
| 2026-10-03 | `fix` | `ProjectSection.svelte`, `ProjectCard.svelte`, `utils/feature-data.ts` | **项目页三处修复**：①**搜索框崩溃根因**——`filteredItems` 关键词匹配数组含 `item.phase`，自动收录（discovered）条目无 `phase`/可能无 `summary`，空查询时短路不触雷、一输入即 `undefined.toLowerCase()` 抛错并把整岛水合打挂（实测症状：搜索框输入无反应）；改为 `(... ?? "")` 空安全并对 discovered 条目的 `summary` 补 `""` 默认。②**卡片图标支持仓库自持图片**——`project.icon` 为 `http(s)://` 时渲染 `<img>`（`docs/icon.svg` 经 jsdelivr），否则维持 iconify 字形；新增 `__icon-img` 样式（42px 圆角、elevation-1）。验证：本地探针 20 卡、8 个仓库图标、搜索 steam→0 / rust→5 / 清空→20、零 console error；astro check 0/0/0、biome 干净、build exit 0。项目页 spec 本机 7 failed 为既有基线（base 路径 `/projects/` 丢 `/MangoMesa` 前缀致 0 卡，stash 前后一致，非本次引入；CI 不跑 Playwright） | ArchivalEra |
| 2026-10-03 | `chore` | `pnpm-lock.yaml` | **锁文件同步**：登记 `@shirone-plugins/steam-recent` link 依赖（随上一条 refactor 的 package.json 变更） | ArchivalEra |
| 2026-10-03 | `refactor` | `src/pages/games.astro`, `package.json`, `src/i18n/*`, `src/types/gamesConfig.ts`, `src/config/*` | **「最近在玩」整体迁出主题、落为插件 `@shirone-plugins/steam-recent`**（上游移植友好）：主题侧组件（壳/展示块/卡片）删除、i18n 三键×10 语言与 `types`/`config` 的 steam 扩展全部还原为上游原样（i18n/types/config 对上游零冲突面），插件自持文案与类型（what-im-doing 文案内联惯例）；主题仅剩 4 行钩子（games.astro import + 渲染 + 快照 json 读入）与 1 行 link 依赖。插件自包含：`resolveSteamRecentOptions` 选项解析（maxItems 钳 1–8）、section 两个 svelte（纯 SSR，background-image 双层封面免 JS 回退）、CLI `steam-sync`（--recent/--apps + --out，keepLastValid）与 3 个 node --test（打 dist）。验证：插件测试 3/3、主题 astro check 0/0/0、biome 干净、build exit 0 且 `/games/` 含区块 | ArchivalEra |
| 2026-10-03 | `refactor` | `.github/workflows/deploy.yml` | **Steam 快照拉取归属内容仓**（数据归内容域）：deploy workflow 撤掉 `steam-sync --recent` 步骤与主题仓 Secrets 需求——改为内容仓新增 `steam-sync.yml` 定时（每日 4 次）拉取并提交 `data/games.recent.json`，快照有变化时用 `DISPATCH_TOKEN` 显式派发 `content-updated`（GITHUB_TOKEN 推送不触发其他 workflow，显式派发避免漏重建）；主题部署链回到纯消费：`content:sync` 物化快照，astro 构建期 SSR 直出。凭据 `STEAM_API_KEY`/`STEAM_ID64` 改配内容仓 Actions Secrets | ArchivalEra |
| 2026-10-03 | `refactor` | `GamesRecent*.astro/svelte`, `GameRecentCard.svelte`, `games.astro`, `types/gamesConfig.ts`, `config/gamesConfig.ts`, `deploy.yml` | **「最近在玩」从运行时按需平面迁回构建期快照平面**（回应「heart 不臃肿」）：heart 的 `/api/steam/recent` 撤退（key 原本要存边缘环境变量、代理职责与心脏定位相悖），数据链改为部署 workflow 构建前 `steam-sync --recent`（内容仓脚本）拉取落盘 → `content:sync` 物化 → `games.astro` frontmatter 读入 → 纯 SSR 直出。island 去掉 fetch/水合/onerror 状态机（Svelte 5 禁字符串事件属性，封面改 background-image 双层、URL 404 时渐变底层自然露出，零 JS 回退），@iconify/svelte 图标换 AccentBar 头部（SSR 不渲染 iconify）；删除 `GamesRecentSection.astro` 过渡层与 `SteamRecentConfig.endpoint` 字段。凭据改存 GitHub Secrets（`STEAM_API_KEY`/`STEAM_ID64`，配好后随部署生效），每日 04:17 兜底 cron 顺带刷新快照 | ArchivalEra |
| 2026-10-03 | `test` | `playwright.config.ts` | **浏览器通道按平台分流**：`channel` 由硬编码 `chrome` 改为 `win32 → chrome / linux → chromium`——本 Linux 环境没有 Google Chrome（`/opt/google/chrome` 不存在），Playwright 自带 chromium 缓存可用；Windows 开发环境行为不变。另记录两个本机事实：shell 全局 `http_proxy=127.0.0.1:2080` 会让 playwright webServer 的就绪探测打进代理而失败（跑测试须剥离代理环境变量）；dev 水合 0 卡为本机已知基线（09-30 已记），与本次改动无关 | ArchivalEra |
| 2026-10-03 | `feat` | `src/components/organisms/GamesRecent*.astro/svelte`, `GameRecentCard.svelte`, `src/pages/games.astro`, `src/types/gamesConfig.ts`, `src/config/gamesConfig.ts`, `src/i18n/*`, `src/config/README.md` | **游戏页新增 Steam「最近在玩」区块**（运行时按需平面）：三段式——`GamesRecent.astro` 壳（L1 `steamRecent.enable` 短路 + L2 动态导入分区，关闭时零 DOM/零请求/零脚本）→ `GamesRecentSection.astro`（静态持有 island 并挂 `client:visible`；client 指令要求静态标签，不能贴在动态导入的变量组件上——首版直贴导致构建 `no-matching-import`，分层后通过）→ `GamesRecentIsland.svelte`（视口触发单次 fetch、8s 超时熔断、响应字段白名单清洗并按 maxItems 封顶、失败静默降级空状态、`$effect` 清理中止在途请求）；`GameRecentCard.svelte` 分子（16:9 CDN 封面 + 近两周时长，整卡外链商店页，onerror 回退渐变横幅）。配置：`GamesConfig.steamRecent`（默认 `enable:false`）+ `config/README.md` 收录 + i18n 三键×10 语言。数据端点为 isui.ren-heart 边缘代理 `/api/steam/recent`（key 只存边缘环境变量）。验证：astro check 0/0/0、biome ci 干净、`pnpm build` 通过且产物含 island chunk；内容仓 `config/games.yaml` 已启用（站点级） | ArchivalEra |
| 2026-09-29 | `fix` | `astro.config.mjs` | **更新 whatImDoing 遥测端点配置以适配 EdgeOne 反代变更**：将同源反代 `/activity` 置于第一候选顺位，紧随直接上游回退 `https://api.mango-mesa.ccwu.cc/activity` 与历史兼容路径，适配 EdgeOne 边缘反代去除 `/api` 前缀后的生产端点 | ArchivalEra |
| 2026-09-30 | `feat` | `scripts/content/config-domains.mjs`, `.agents/skills/*`, `docs/content-separation/*`, `docs/sidebar-system.md`, `tests/site/games.spec.ts` | **把 games / series 两个新领域「接全」**（承 `7547935` 的功能移植）：①**配置域注册**——`CONFIG_DOMAINS` 补 `games`（`GamesConfig`）与 `series`（`SeriesConfig`）两项，否则内容仓永远无法覆盖这两个配置；**实测生效**：临时放一个 `config/games.yaml` 后 sync 从 `config overlays 25` 变为 **26**、生成物出现 `GamesConfig` 覆盖块，删除后复原为 25（探针文件已清）。②**文档与技能同步**（上游同批 7 个文件、17 处）——`shirone-data`/`shirone-config`/`shirone-sidebar` 技能与 `skills/README` 补上 games 数据页、`seriesConfig.ts` 速查行、`series` widget 与完整的 `SidebarPage` 清单；`docs/content-separation/README.md` 补 `content/series/` 与 `data/games.ts` 目录位；`config-overlay.md` 补 5 行覆盖文件对照、导航预设 **15 → 17**（`Games`/`Series` 各一行）；`docs/sidebar-system.md` 补页面标识符与 widget 表行。③**收录 `tests/site/games.spec.ts`**：与 `series.spec.ts` 不同，它依赖的 `src/data/games.ts` **随本仓发布**，且构建产物实测含 3 处 `game-card` 与两条游戏名，断言与实际内容吻合，故收录；`series.spec.ts` 依赖的 `/posts/markdown-extended/` 与系列实体在本仓都不存在（实测 0 篇 / 0 条），任何环境都过不了，**不收**。**本机已知现象（非本次引入）**：这些 `client:only` 水合页面在本机 dev 下渲染出 0 张卡（moments.spec 同样如此，改动前基线已复现），而构建产物正常——属本机 dev/水合环境问题；本仓 CI 三个 workflow 均不跑 Playwright，故不影响 CI。验证：`pnpm check:manifest` 三节全绿（skills 路径引用 165 条一致）、`astro check` 0 错误 0 警告 0 提示 | ArchivalEra |
| 2026-09-30 | `test` | `tests/ssr-node-shims.test.mjs`, `tests/new-post.test.mjs` | **再收上游两个集成层单测**：`ssr-node-shims`（SSR Node 垫片契约）与 `new-post`（脚手架输出契约，正好覆盖本轮移植的 `scripts/new-post.js` 时区行为）在本仓实测通过，故收录。上游同批还有 `load-config`/`paths`/`registry` 三个单测，其断言针对上游集成内部形状（如 `isThemeRepo` 模式判定、配置打包缓存语义），与本仓 `detectPluginMode` 形状不同、实测失败，**故不收**（本仓集成层分叉是既有个人化，不为此改上游代码）。验证：全量单测 **388/388** | ArchivalEra |
| 2026-09-30 | `feat` | series/games 两个功能域及全部集成点（26 个既有文件 + 28 个新文件，见下） | **移植上游 series 与 games 两个功能域**（上游 09-16~09-21 的 series 系列约 25 个提交，含其后的 `d3a7897` 底部系列块位置修正）。**series**：新增集合（`content.config.ts` 加 `series` 集与文章字段 `series`/`seriesOrder`）、`config/seriesConfig.ts`、`types/seriesConfig.ts`、纯函数 `utils/series-utils.ts`、分子 `Series.astro`/`SeriesCard.astro`、索引页与详情页、`.vscode/schemas/series.schema.json`、单测；集成点逐一对齐上游：**有效分类回退链**（显式 category → 系列默认分类 → 未分类）在 `getRawSortedPosts()` 落地并同步进 `getCategoryList()`，未知系列 slug 一次性构建告警；i18n **10 键 ×（枚举 + 10 语言）**；nav 预设/默认菜单/不可用路由表、sidebar `series` widget、`SideBar.astro` componentMap、SiteStats 统计行（`enable:false` 时不产出该行，零额外负担）、`utils/url-utils.getSeriesUrl`、`site-stats` 与 `sitemapFilter`。**games**：`gamesConfig`/类型/数据、`GameCard.svelte`/`GamesSection.svelte`/`games.astro`、schema、i18n **14 键 × 11 文件**、nav/侧栏/sitemap/`feature-data.resolveGamesData`。**集成层按用户主张整搬上游重构**：`src/integration/collections.ts` 采用上游新版（去掉 `defineCollections`，改 `createCollection` + 四个 schema 导出）、新增 `collections.manifest.json`（打包流水线读的唯一集合清单）与 `tests/collections-manifest.test.mjs`（校验 manifest ↔ collections.ts ↔ content.config.ts 三者一致，正是它逼出「集合目录必须真实存在」）；`src/integration/index.ts` 与 `docs/npm-package-mode.md` 同步改为新说法。**本仓架构适配**：`src/data/` 属内容仓同步域（主题侧新增会被 prune——games 数据首次即被 prune 掉），故 `data/games.ts` 放进内容仓 `isui.ren-Blog/data/` 由 sync 物化；games 演示封面留在主题 `src/assets/games/`（Astro 图片管线正常产出 `/_astro/yihuan-hero.*.jpg`）。**未收录**：上游两个写死演示内容的站点 spec（`tests/site/series.spec.ts` 指向 `/posts/markdown-extended/`、`games.spec.ts` 指向演示条目），按 contribute §2.6「测试不得断言硬编码演示数据」不收；纯函数单测（`series-utils.test.mjs`）已收。**验证**：`astro check` 0 错误 0 警告 **0 提示**、`biome ci ./src`（431 文件）无告警、单测 **369/369**（较移植前 348 增加 21 项）、`pnpm build` 成功并产出 `dist/games/index.html` 与 `dist/series/index.html`。**遗留（需你定夺，均为一行的开关）**：①`gamesConfig.enable` 与 `seriesConfig.enable` 上游默认均为 `true`，故线上会多出 Games/Series 两个入口——Games 页当前展示的是上游**占位演示条目**（`data/games.ts` 自带说明「请按自己的实际情况调整」），Series 页为空（无系列内容）且构建会重复告警 `collection "series" does not exist or is empty`；②想撤下只需把对应 `enable` 置 `false`，或把 `data/games.ts` 换成真实条目 / 在内容仓加系列文档 | ArchivalEra |
| 2026-09-30 | `build` | `package.json`, `pnpm-lock.yaml`, `.npmrc` | **依赖对齐上游并把 registry 钉到官方（AWS 承载）**：按上游当前清单升级 11 项——`astro 7.3.2→7.3.5`（上游 `187a6dc`：7.3.3 改了传播资产模块携带 style id 的形状，本主题不读该形状）、`vite ^8.2.2→^8.3.1`、`svelte ^5.56.8→^5.57.1`、`@astrojs/mdx ^8.0.1→^8.0.2`、`subset-font 2.5.0→2.7.0`、`yaml ^2.9.0→^2.9.1`、`@astrojs/ts-plugin ^1.10.11→^1.10.12`、`@biomejs/biome 2.5.13→2.5.14`、`@iconify-json/* ` 两项、`@playwright/test ^1.62.1→^1.63.0`。`.npmrc` 增加 `registry=https://registry.npmjs.org/`——**npm 官方 registry 本身就是 AWS（CloudFront + S3 源）**，并不存在另一个「AWS 牌」公开 npm 镜像；钉住它使本地与 CI 取包来源一致。**踩坑**：本机直连该 registry 单次元数据请求约 2.9s（阿里 npmmirror 约 1.0s、腾讯云约 1.9s），故换版本后 pnpm 的解析阶段会长时间无输出（管道下不打进度行），**并非卡死**——已确认其已写完 lockfile 与 node_modules。验证：`astro check` 0 错 0 提示、`biome ci ./src`（新版本 biome）无告警、单测 348/348、`pnpm build` 成功；构建里那条 `astro-icon Failed to load icons from "src/icons"` 警告在升版前日志中同样出现一次（该目录由脚本生成），属既有 | ArchivalEra |
| 2026-09-30 | `feat` | `scripts/new-post.js`, `.agents/skills/shirone-writing/SKILL.md` | **移植上游 `88ce9e0`（脚手架按站点时区写 `publishedAt`）**：`pnpm new-post` 现在同时写入 `published` 与 `publishedAt`，两者出自**同一次时区换算**，因此必然落在同一天。旧写法是「机器本地日期 + 硬编码 `+08:00`」，机器时区与站点时区不在同一天时（例如 UTC 机器在 16:00–24:00 之间，站点已是次日）会写出**必然构建失败**的文章——`validatePublicationMetadata()`（`src/utils/content-date.ts`）按 `siteConfig.timeZone` 把 `publishedAt` 映回日历日再与 `published` 比对。时区来源优先序：`SHIRONE_TZ` 环境变量 → 内容仓覆盖层 `src/user/user-config.ts` → `src/config/siteConfig.ts` → 机器时区；非法时区在写盘前报错退出。**实测**：默认得 `published 2026-09-30` + `publishedAt 2026-09-30T15:22:49+08:00`（同日、站点偏移）；`SHIRONE_TZ=UTC` 得 `+00:00`；`SHIRONE_TZ=Bogus/Zone` 报 `Error: invalid time zone`、退出码 1、未落文件。技能文档同步补上该约定与解法。本仓该脚本与上游父版本逐字节相同，故整体采用上游新版 | ArchivalEra |
| 2026-09-30 | `fix` | `src/components/molecules/MomentCard.svelte`, `src/components/organisms/MomentSection.svelte`, `src/styles/markdown.css`, `src/components/organisms/Search.svelte`, `src/components/molecules/License.astro` | **移植上游三笔小修复**：①`15efafe` 动态卡片长链接撑破窄屏——`.moment-section__list` 轨道由 `1fr` 改为 `minmax(0, 1fr)`、卡片补 `min-width: 0`、正文与 `.custom-md a` 的 `overflow-wrap` 由 `break-word` 改为 `anywhere`（只有 `anywhere` 的换行机会会参与 min-content 计算，`break-word` 不会，故 400px 视口下卡片曾量到 779px 挤在 315px 列里）；②`aff997f` 搜索框清空后结果不刷新——响应式条件由 `initialized && keywordX` 收敛为 `initialized`，否则关键字变空时条件转假、旧结果残留；③`8250829` 文章协议卡片同时用填充面与 `outline-variant` 描边、不符合 M3 任一卡型变体，去掉描边与相邻的无边框 ArticleShare 对齐。验证：`astro check` 0 错、`biome ci ./src` 无告警、单测 348/348 | ArchivalEra |
| 2026-09-30 | `fix` | `package.json`, `pnpm-lock.yaml`, `src/config/integrationsConfig.ts`, `src/utils/fancybox-handler.ts` | **移植上游 `ce0fbdd`（安全修复 + 首开 404）**：①`pnpm.overrides` 把传递依赖 `serialize-javascript` 钉到 7.0.5——本仓经 `rollup-plugin-terser@7.0.2` 实际拉入脆弱的 `4.0.0`（并连带弃用包 `randombytes`），重算 lockfile 后两者均已消失；②Astro 的 MDX 桥会在 Rolldown 之前注入 `"use astro:head-inject"` 指令，其 `MODULE_LEVEL_DIRECTIVE` 警告对最终浏览器产物无意义，按上游写法带移除条件地过滤；③Fancybox 自定义 CSS 由动态 `import()` 改为静态导入，避免 Astro 为「会被内联、不单独产出文件」的 chunk 生成预加载 URL 而导致首次打开 404。验证：`astro check` 0 错、`biome ci ./src` 无告警、`pnpm check:manifest` 通过、单测 348/348、`pnpm build` 成功 | ArchivalEra |
| 2026-09-29 | `feat` | `astro.config.mjs` | **取票接线（signed reads, ADR-0027）**：`mellowPlayer()` 新增 `ticket: { endpoint: "/api/mp-ticket", hosts: ["cdn-oracle.isui.ren"] }`，把该主机的嵌入交给「每浏览会话现签」——插件在挂载前向站点自有路径 `POST /api/mp-ticket` 取一张预签名 URL，签名 URL 随后顶替裸地址喂可达性探测与引擎（顺序不能反：签名源上对裸地址探测会把冷对象误读成「不可读」）。**站点只过票、不过字节**，媒体仍由 cdn-oracle 直出。**路径约定**：站侧一律 `/api/<服务公开名>`，与上游公开名逐字对齐（同 `/api/activity` ↔ `/activity`），故取票是 `/api/mp-ticket` ↔ `/mp-ticket`。反代侧由 heart middleware 承接（同日 heart 仓 `feat(middleware): reverse-proxy the per-session ticket endpoint`）。**上线顺序的安全性**：前置路由 worker 尚未部署，取票请求会失败，插件按设计静默退回裸地址——与接线前行为逐字一致，故本次接线是零风险的前置准备，对方部署后无需再改站侧。**构建级验证**：`npx astro check` 0 错误；`pnpm build` 产物中 `ticket:{endpoint:"/api/mp-ticket",hosts:["cdn-oracle.isui.ren"]}` 确在页面脚本内（26 个 HTML 中 18 个引用该脚本，其余为无嵌入页面） | ArchivalEra |
| 2026-09-28 | `fix` | 腾讯云 EdgeOne 规则 `rule-3usngannhvqa`（**非仓库文件**） | **补齐他们文档要求的 `UpstreamHTTP2: on`**：`Clouddrive-as-Origin` 的 `docs/usage.md` §8「Putting a CDN in front」列了边缘侧必须的六项，逐项核对我这条规则发现只缺这一项（其余 `RangeOriginPull` on、`ModifyRequestHeader` 注入 `X-Origin-Token`、无 Host 改写、以及我此前加的「缓存键忽略 query」都已满足）。补上后六项全绿。该要求的原因是他们自己的话：一条 H2 连接承载多路区间流。**同时记下 §8 里三条影响验证习惯的实测事实**：①边缘的 `eo-cache-status: HIT` **不等于字节在边缘**（区间请求曾两次回源而两次都标 HIT）——所以「缓存键是否忽略 query」这种**键**层面的验证有效（他们规定的验法正是这个），但别把 HIT 当字节证据；②边缘会**掩盖源站错误**（源站 429/503 到查看者手里可能变成 206 + 短 body 或空 body）；③边缘会**追加** `X-Forwarded-For`，取信要读**最后**一段 | ArchivalEra |
| 2026-09-28 | `fix` | 腾讯云 EdgeOne 规则 `rule-3usngannhvqa`（**非仓库文件**） | **落地 Clouddrive-as-Origin 签名化改造的前置条件：缓存键忽略整个 query string**。他们 ADR-0027 / spec §6 明确：内容读取今后必须带 SigV4 预签名 URL，若边缘缓存键仍含 query，则每个会话都是一条独立缓存条目——命中率崩塌、回源被压、洪水「带着签名」重来；这一步是 rollout 第 1 步、硬前置。做法：在原 host 限定规则上追加 `CacheKey` 动作（`FullURLCache: off` + `QueryString: {Switch: off}`），原四个动作与回源秘钥、600s 超时、响应头逐字保留。**踩坑**：规则动作里字段名是 `FullURLCache`（大写 URL，与 `DescribeRulesSetting` 里的小写 `FullUrlCache` 不一致），且校验器要求 `FullURLCache` 与 `QueryString` **同时存在**——小写拼写会被判定为「五个维度一个都没给」。**按他们规定的验法实测**：改造前 `?x=1`/`?y=2`/`?z=3` 三个 query 全是 `MISS`（各自独立条目，age 0），改造后三个不同 query 全落同一个条目 `HIT` ✓。另核实两处现状：不存在的对象**带伪签名 → 403 + `no-store` + MISS**（签名先于业务面校验，且拒绝不入缓存），**不带签名 → 404**（放行到业务面）——即他们 rollout 第 2 步的状态：签名通道已生效、`front_content_auth` 尚未翻闸 | ArchivalEra |
| 2026-09-27 | `fix` | 腾讯云 EdgeOne 规则 `rule-3usngannhvqa`（**非仓库文件**） | **把 CORS 从 `*` 收紧为只认本站**：`ModifyResponseHeader` 的 `Access-Control-Allow-Origin` 由 `*` 改为 `https://isui.ren`（其余动作与回源秘钥不动）。实测两个反直觉点：①**固定值不需要 `Vary: Origin`**——EdgeOne 对固定值是按请求判定是否下发，`eo-cache-status` 在「本站先/陌生站先」两种顺序下都是 `HIT`，缓存仍是同一对象，既不会把头误发给别的站点，也不会把缓存按 `Origin` 打碎（需 `Vary` 的是反射式写法，规则引擎另有 `Vary` 动作可用）；②非匹配 `Origin` 请求**完全收不到** `access-control-allow-origin`，浏览器直接 `Failed to fetch`——已用 `http://127.0.0.1:4399` 上的另一个站点实测拦截，同时本站文章页复验引擎仍判定 `mellow`、canvas 3840×2160 出帧、6 次请求 0 次开放式。**未做**防盗链：CORS 只管「读不到字节」，媒体元素无 CORS 仍可被别站 `<video>` 直接播；彻底拦住需 `Referer` 校验（在安全模块，不在七层规则引擎）或签名 URL（规则引擎有 `Authentication` 动作，但静态站需要有人签发）。改动前规则已导出备份 | ArchivalEra |
| 2026-09-27 | `fix` | 腾讯云 EdgeOne 规则 `rule-3usngannhvqa`（`isui.ren` zone / `zone-3taqnjqfr1zo`，**非仓库文件**） | **给 cdn-oracle 源站加 CORS 响应头，打通有界 Range 读取**：Mellow-Player 用 `fetch` 读媒体（只有它能控 `Range`），而 `fetch` 跨源要 `Access-Control-Allow-Origin`，媒体元素不要——于是该源站「能播但读不到」。用 `ModifyL7AccRule` 在原有 host 限定规则上**追加**一个动作（原三个动作与回源秘钥、600s 超时逐字保留）：`ModifyResponseHeader` → `Access-Control-Allow-Origin: *` + `Access-Control-Expose-Headers: Content-Range, Content-Length`（后者必需：`Content-Range` 不在 CORS 安全列表响应头里，而引擎的文件大小只从它来，`bounded_source.ts:297`）。实测：浏览器跨源 `fetch` 通、`bytes=0-0` 回 `206`；线上该文嵌入的引擎判定转为 `mellow`，播放 8.9 MB / 5 次有界请求，**开放式 Range 0 次**，Cues 索引尾部一次读完，canvas 3840×2160 出帧。无需预检（实测 `OPTIONS` 0 次）故不必 `Access-Control-Allow-Headers`；`ACAO: *` 故不必 `Vary: Origin`。改动前规则已导出备份（`DescribeL7AccRules` 原文），回滚即去掉该动作 | ArchivalEra |
| 2026-09-26 | `fix` | `.github/workflows/ci.yml` | **修正上一条的 CI 步骤**：Node 22 的 `--test` 不接受目录参数，会把目录当入口模块去 require 并报 `MODULE_NOT_FOUND`，于是「拿目录当参数」让该步直接红——套件本身是 58/58 通过的。改为只引号包住变量、把 glob 交给 shell 展开，各 Node 版本行为一致 | ArchivalEra |
| 2026-09-26 | `ci` | `.github/workflows/ci.yml` | **CI 里补上引擎契约校验**：`checks` 作业新增 Mellow-Player 的软依赖 checkout（`continue-on-error`，与 Deploy 同款）与一步「把引擎产物喂给播放器插件自己的测试套件」。此前 CI 从不打包引擎，`tests/mellow-contract.test.mjs` 因此在 CI 里永远自我跳过——上游当天就改了 4 个提交（CI + npm→pnpm + 工具链升级），这类漂移当时无人拦。现在：上游接口改名/改能力会在 CI 里变成红叉而不是读者按下播放时的 `undefined is not a function`；拿不到引擎产物时该用例仍自我跳过，其余 57 项照跑（实测有产物 58/58 全过、无产物 57 过 1 跳）。另核实：上游这 4 个提交**零 `src/` 改动**，契约未受影响；对方把本地产物与线上产物做 sha256 对比为同一份（`a21e8b04…`），上一轮记录的工具链字节差异随其 vite 升到 8.3.1 自然消失——本地与 CI 现已逐字节一致 | ArchivalEra |
| 2026-09-26 | `feat` | `astro.config.mjs`, `scripts/plugins/build.mjs`, `scripts/plugins/vendor-engine.mjs`, `src/i18n/player-labels.ts`, `src/i18n/i18nKey.ts`, `src/i18n/languages/*.ts`, `src/styles/markdown/artplayer.css`, `src/plugins/markdown/manifest.json`, `.agents/skills/shirone-markdown-syntax/SKILL.md`, `tests/site/mellow-player.spec.ts`, `tests/utils/player-labels.test.mjs`, `package.json`, `.gitignore` | **接入 Mellow-Player 播放表面**：`::artplayer` 的 SSR 原生 `<video>` 现由新插件 `@shirone-plugins/mellow-player` 按需接管为 M3E 播放表面，作者语法与旧内容零改动。三层加载：引导脚本（仅内联「页面上有嵌入才 `import()` 运行时」）→ 运行时/表面/适配器（首个嵌入出现时，分块 `enhance.*.js`）→ 引擎模块（读者按下播放才取，实测点击前 0 请求、点击后恰好 1 次）；引擎按容器选（Matroska → Mellow 有界 Range/WebCodecs，其余 → 原生），`preload=auto` 时接近视口预载、`content:replace` 重扫、按 `isConnected` 回收表面。**包态约束**：标签桥接 `src/i18n/player-labels.ts` 刻意不 import 插件类型（`src/i18n/` 随 npm 包发布，而 `@shirone-plugins/*` 在用户项目中不存在），改用本地形状 + `tests/utils/player-labels.test.mjs` 对着插件产物核对 22 键；新增 22 个 i18n 键补齐 10 语言。**两处实测修正**：`artplayer.css` 补 `.m3-artplayer__video[hidden] { display: none }`（主题的 `display:block` 会压过 UA 的 `[hidden]`，否则被接管的元素仍占据布局）；引擎 URL 必须带站点 base（裸 `/vendor/...` 在 base 部署下 404，改走 `url()`）。引擎产物由 `vendor-engine.mjs` 从同级 Mellow-Player checkout 构建，`cacheDir`/`outDir` 均留在本仓、对方仓零写入，CI 无 checkout 时为空操作且**不对外声明 URL**（宁可退回原生，也不留一个 404 的引擎地址） | ArchivalEra |
| 2026-09-26 | `chore` | `src/user/user-config.ts` | **配置覆盖同步**：`content:sync` 按内容仓 `config/projects.yaml` 重算覆盖文件，把新增的 `discovered` 分类（自动收录）同步进来 | ArchivalEra |
| 2026-09-26 | `feat` | `src/utils/feature-data.ts`, `src/types/projectsConfig.ts`, `src/components/molecules/ProjectCard.svelte`, `src/config/projectsConfig.ts`, `.github/workflows/deploy.yml` | **项目页改为全自动收录**：清单条目里没被策展的仓库直接成卡（名字/简介/语言/地址/年份全部取自 GitHub，不编任何编辑性字段）；`ProjectItem.phase` 因此改为可选，缺省时卡片不渲染阶段胶囊；新增 `discovered` 分类；探测步骤参数由 `--whitelist` 换成 `--exclude-file`（指向内容仓 `data/repo-exclusions.txt`）| ArchivalEra |
| 2026-09-26 | `refactor` | `.github/workflows/deploy.yml` | **vendor 前缀重写模块**：部署时把 `repo-pages` 的构建产物拷进 heart 仓 `deploy` 分支（`rewrite-for-prefix.mjs`），供其 middleware 动态 import。每次部署重算，edge 那份与插件源码不可能漂移；此前两份手抄实现带上同一个转义缺陷的成因就此消除 | ArchivalEra |
| 2026-09-26 | `fix` | `src/utils/feature-data.ts`, `.github/workflows/deploy.yml`, `.gitignore` | **修正清单落点（实测发现）**：产物从 `src/data/` 顶层移入自己的子目录 `src/data/repo-inventory/`。原因：`content:sync` 的裁剪只豁免「内容仓不拥有的顶层段」，而顶层文件的顶段是空串、与内容仓 `data/` 下的 `projects.ts` 同段，因此被当成内容仓文件裁掉（`anime-snapshots/` 用子目录正是同一约定）。实测移入后 `pruned 0` 且文件存活；线上 `sites.json` 已发布且 60s TTL 生效 | ArchivalEra |
| 2026-09-26 | `feat` | `.github/workflows/deploy.yml` | **接入构建期仓库清单探测**：在内容物化之后、站点构建之前读一次白名单的 GitHub 状态与镜像树，产出 `src/data/repo-inventory.json`（供项目页 join）并复制为 `public/sites.json`（供页面手动刷新）。该步 `continue-on-error`，GitHub API 异常时博客照常发布、项目页退化为无徽章，但日志留红叉使降级可见 | ArchivalEra |
| 2026-09-26 | `fix` | `src/utils/feature-data.ts`, `biome.json` | **修正上一提交的两处问题**：清单 glob 加 Vite-only 守卫（纯 Node 单测运行器下没有 `import.meta.glob`，此前导致 CI `Run unit tests` 失败，与 `markdown-assets.ts` 同法处理）；**撤回 `biome.json` 对该生成物的豁免**——按 CONTRIBUTING「All source files must be formatted with Biome」，改由 `repo-inventory` 的序列化器直接产出 Biome 形状的 JSON（tab 缩进、对象展开、短数组按 80 列折叠） | ArchivalEra |
| 2026-09-26 | `feat` | `src/utils/feature-data.ts`, `src/utils/repo-utils.ts`, `src/types/projectsConfig.ts`, `src/components/molecules/ProjectCard.svelte`, `src/components/organisms/ProjectSection.svelte`, `src/pages/projects.astro`, `src/i18n/*`, `biome.json` | **项目页接入仓库镜像状态**：`ProjectItem` 新增可选 `state`，构建期按 `repository` 名 join `repo-inventory` 清单（清单以 `import.meta.glob` 读取，缺失即零负担）；卡片出「镜像可用 / 仅 README / 未就绪」徽章与本地加速标记；项目页增加数据时间与手动刷新，**点击才发起请求**（遵循 §2.4 按需惰性加载契约，进入页面零请求）；新增 7 个 i18n key 覆盖十语言 | ArchivalEra |
| 2026-09-26 | `chore` | `scripts/plugins/build.mjs` | **插件构建清单接入 repo-inventory**：把新插件 `@shirone-plugins/repo-inventory` 登记进 workspace 插件构建清单，供构建期仓库清单探测使用。该步只编译插件，不接入任何页面渲染，站点输出与未接入时完全一致 | ArchivalEra |
| 2026-09-20 | `fix` | `src/components/organisms/TopAppBar.astro` | **顶栏 Bahnhof 胶囊去重**：移除桌面顶栏重复的 Bahnhof 站台胶囊（含呼吸灯、Hbf 徽章与专属样式），导航恢复为通用链接渲染；头像卡与移动端抽屉入口保留 | ArchivalEra |
| 2026-09-20 | `feat` | `src/config/siteConfig.ts`, `src/layouts/Layout.astro` | **站点图标切换为头像**：favicon 由 Shirone 默认图标改为 `assets/images/avatar.jpg`，并经 `getImage()` 压成 64px WebP（约 1.4KB）后接入 Astro 资产管线；public 绝对路径、远程 URL 与 SVG 保持原样 | ArchivalEra |
| 2026-09-20 | `docs` | `maintaince.md`, `.github/workflows/deploy.yml` | **部署落点文档订正**：将手册中的生产站点、`CONTENT_DIR` 与 heart 部署目标从旧的 `/Blog/` 统一订正为实际的 `/MangoMesa/` | ArchivalEra |
| 2026-09-18 | `chore` | `pnpm-lock.yaml` | **锁文件规范同步**：同步 pnpm-lock.yaml 锁文件规范，确保 CI 跨仓校验 install --frozen-lockfile 顺利通过 | ArchivalEra |
| 2026-09-18 | `feat` | `src/data/projects.ts`, `src/data/compass.ts` | **更新项目与罗盘导航**：在开源项目展台（/projects/）与站点罗盘（/compass/）中接入 S26-1 课程知识库，提供国内毫秒级直连仓库镜像与高精度公式阅读站入口 | ArchivalEra |
| 2026-09-17 | `feat` | `TopAppBar.astro`, `SiteNavigationDrawer.svelte`, `Profile.astro` | **Bahnhof 站台全端胶囊化硬接入**：将 Bahnhof 从普通链接升级为 M3E 交互胶囊：桌面端顶栏独立呼吸指示灯药丸胶囊、移动端抽屉带实时 Hbf 状态徽章的胶囊行、作者卡片侧栏站台穿梭胶囊，全端毫秒直达中央调度大屏 | ArchivalEra |
| 2026-09-16 | `docs` / `feat` | 全局 / `maintaince.md`, `.githooks/` | **初始化运维基线与预推送 Hook**：创建主题维护手册，确立双重形态契约、上游工作区隔离、原子清单对齐与 pre-flight 检查流程；配置 pre-push hook（支持 core.hooksPath、空推放行与标签旁路），确保每次 push 必记变更日志 | ArchivalEra |
| 2026-09-16 | `feat` | `astro.config.mjs` | **实时遥测端点注入**：在 integration 配置中增加 `what-im-doing` 生产边缘 Worker 实时请求端点 (`api.mango-mesa.ccwu.cc`) | ArchivalEra |
| 2026-09-15 | `fix` | `src/types/` | **追番类型结构兼容**：同步 upstream `AnimeItem` 结构，将 progress 及 identity 等扩展字段设为可选，消除在双仓构建时的 TypeScript 诊断报错 | ArchivalEra |
| 2026-09-15 | `chore` | 全局合并 | **上游 v1.0.0 M3E 合并**：合并 `LyraVoid/Shirone` 官方 v1.0.0 M3E 架构更新，全面升级 Material 3 Expressive 设计系统与底层 Astro 编译管线 | ArchivalEra |
| 2026-09-14 | `feat` | `astro.config.mjs` | **动态 SVG 插件集成**：在 Markdown 处理管线中接入 `@shirone-plugins/dynamic-svg`，支持与 pretext 联动的 M3 主题动态染色 | ArchivalEra |
| 2026-11-16 | `fix` | `src/utils/feature-data.ts` | **私有仓真正排除（66aa9ad）**：上一版只把图标与分类改成机器事实，卡片来源仍是手写 `data/projects.ts`——于是私有/已删/被排除的仓照样出卡（实测 Policy-Gateway、Clouddrive-as-Origin 在 GitHub API 均 404，页面上仍有卡片）。改为**清单是卡片唯一来源**：`repo-inventory` 的 entries 决定谁上卡片，`projects.ts` 降级为按仓名索引的文案覆盖表（标题/简介/技术栈/封面/阶段/置顶），清单没有的仓一律不出卡——覆盖表不是白名单。私有仓排除因此只发生在插件 `selectDiscovered` 一处（private ‖ fork ‖ 排除表 → 不进清单），页面不再有这个判断。保留一条例外：仓库不属于本账号时（上游主题 LyraVoid/Shirone）永远进不了 owner 作用域的清单，这类条目仍从文案表渲染，owner 由清单 URL 推出、不写死。无清单时（本地未跑探测 / npm 包模式）退回纯手写表，行为不变。验证：tsc 0 错、biome clean；构建后 29 张卡，`data-project` 中 Policy-Gateway/Clouddrive-as-Origin 均不存在，外部 Shirone 保留，其余被清单收录的策展仓保持卡片与文案 | ArchivalEra |
| 2026-11-16 | `refactor` | `src/utils/feature-data.ts`, `src/components/organisms/ProjectSection.svelte`, `src/types/projectsConfig.ts`, `src/config/projectsConfig.ts` | **projects 页去硬编码**：①删除 `SITE_FAVICONS` 手写站点图标表——改用 `repo-inventory` 构建期探测的 `RepoState.siteIcon`（探测该仓发布站点的 `<link rel=icon>` 并内联），加一个站点不再改代码；优先级变为 站点图标 > 仓库自持图标 > iconify 兜底，`isSiteIcon` 仍令站点图标以 `<img>` 原色渲染。②分类也改为机器事实：`category` 由插件的仓名/语言/hasPages 推断（theme/site/tool/app/other），策展条目以机器分类为准、手写仅作清单读不到时的兜底；chips 对配置未声明的机器分类自动补一枚（三级标签来源：配置 → 内置词表 → 键名）。③`projectsConfig.categories` 改为「展示层词汇表」并补齐 site/app/tool/other 四项（内容仓 projects.yaml 覆盖后仍可显示未声明桶）。验证：tsc 0 错、biome 4 文件 clean、`check:manifest` 过；用 28 仓新清单构建后 31 张卡中 5 张渲染真实站点图标（heart/Bahnhof/S26/Mijo/Octave-UI），4 枚 chips（主题/应用/工具/Site），headless 截图确认版式正常 | ArchivalEra |
| 2026-11-15 | `feat` | `src/utils/feature-data.ts`, `src/components/molecules/ProjectCard.svelte`, `src/types/projectsConfig.ts` | **projects 页改用网站实际 favicon（c0c7c2f）**：图标优先级改为「网站实际 favicon > 仓库自持图标 > 手写 icon/iconify 兜底」。`SITE_FAVICONS` 显式查表（website URL → favicon 路径，含 heart 无 website 字段的按 key 特例），只登记 2026-11-15 逐一 probe 过 `<link rel=icon>` 真实可达的站点——不构建期抓取、不猜测；未登记的站照旧走仓库自持图标，缺网站图标不算错误。新增 `ProjectItem.isSiteIcon`：站点 favicon 是彩色品牌图，走 `<img>` 原色渲染；仓库线稿维持 CSS mask 单色，品牌色不被主题色吞掉。验证：tsc 0 错、biome 3 文件 clean、`pnpm type-check` 失败集与基线逐字相同（pre-existing）；用 28 仓新清单构建后 4 张卡（heart/Bahnhof/S26/Mijo）渲染站点图标、其余 27 张不变；`projects.spec.ts` 在基线与 HEAD 失败集一致（环境性，非回归） | ArchivalEra |
| 2026-11-15 | `chore` | `.github/workflows/deploy.yml` | **退役 Blog/ 平滑重定向槽（654524d）**：博客 2026-09-10 迁入 MangoMesa，/Blog/ 约 2 天历史对比 /MangoMesa/ 两个月余，入站外链可忽略（用户裁定）。主题仓部署不再每轮写重定向页；deploy 分支上残留的旧槽由下次部署工作树的 `git add -A` 连带删除；Bahnhof 构建期黑名单继续藏住该 slug 作防御。工作流其余推送块不动，编辑后 run 块 bash -n / YAML 均通过 | ArchivalEra |
| 2026-11-15 | `feat` / `docs` | `.github/workflows/quality-assessment.yml`, `docs/gitroll-2026-11-07-progress.md` | **接本地代码质量评估 CI + GitRoll 第三轮收口（15 个提交）**：①`dbdc43c` 新增 `quality-assessment.yml`（workflow_dispatch + 每周一 cron 17 6 * * 1 + PR）：五项检查全取自本仓既有闸门（biome ci / astro check / type-check / node --test / check:manifest），record 进 `results.tsv` + step summary 表 + 日志 artifact，失败如实报 rc；sibling 插件仓 clone 设 `continue-on-error`（上游缺席不算本仓失败）。②红测证据线：双数组配对是结构性缺陷的注入证明（exit 7 → FAIL(rc=7)），已向 Einfacht #41 提收编请求并获裁决（record() 助手 + 机械子集；本仓双数组为对照组，模板落地后退役）。③第三轮台账与溯源包（0922b65 + 44c666a 定稿，八仓评审背书）：measures 与明细第三轮首次分叉（8/19 仓 507 条）定性为回归、r2 两口径相等为反证；六项共知发现 + 网页报告截断证据并入修复面。④kimi-hook 仓级薄壳（b812da4，用户级零 hook 不变）。⑤模板边界补正（b01a30b）：模板只给记录+自检形状，不指定宿主落点 | ArchivalEra |
| 2026-09-12 | `fix` | `src/components/` | **双仓模式导航项清理**：在双仓模式下自动过滤并剔除未启用特性的导航菜单项，避免产生死链 (fixes #81) | ArchivalEra |
| 2026-09-11 | `fix` | `src/components/` | **评论组件浅色透明背景**：修复 Giscus 评论组件在浅色模式下的 iframe 画布透明度问题 (fixes #80) | ArchivalEra |
| 2026-09-10 | `fix` | 样式与渲染 | **Fancybox v6 样式适配与 TOC 缩进**：适配 Fancybox v6 并兼容内联自定义 CSS；修复文章目录树中 H2 与 H1 的缩进层级区分 (fixes #77, #78) | ArchivalEra |
