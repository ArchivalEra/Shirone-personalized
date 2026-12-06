# Shirone-personalized

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MPL-2.0](https://img.shields.io/badge/License-MPL--2.0-brightgreen.svg)](./LICENSE)
[![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)](https://astro.build/)
[![shirones 0.1.7](https://img.shields.io/badge/shirones-0.1.7-3DA639)](https://www.npmjs.com/package/shirones)
[![Upstream: Shirone](https://img.shields.io/badge/Upstream-LyraVoid%2FShirone-pink)](https://github.com/LyraVoid/Shirone)

基于 [`shirones`](https://www.npmjs.com/package/shirones) npm 包（`0.1.7`）与 [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins) 构建的个性化 Material 3 Expressive 前端风格分支与实验场。本仓库通过 `pnpm up shirones` 直接追踪上游 [`LyraVoid/Shirone`](https://github.com/LyraVoid/Shirone) 更新，无需 Fork 或拷贝核心主题源码；开箱即运行在自带示例内容的自包含 `local` 模式。

---

## 核心定制特性

- **包模式分层扩展**：严格按覆盖面从窄到宽定制主题（`shirones/user/user-config.ts` → `shirones/scripts/` 与 `shirones/pages/` → `src/components/` 与 `src/layouts/` 最小化同名覆盖）。
- **Material 3 Expressive 视觉定制**：固定 Vibrant 主题色相（`hue = 85`）、居中顶栏、双栏侧边栏布局、彩虹签名以及更丰富的访客显示设置。
- **混合时间线信息流**：替换首页与 `/moments` 路由，将长篇博文与轻量动态合并为统一的时间线信息流。
- **数据驱动的展示页面**：替换 `/games`（纯 SSR 的 Steam 最近在玩快照展示）与 `/projects`（构建期开源仓库清单展示）。
- **零负担插件管线**：构建期 Markdown AST 增强（`strip-first-h1`、`dynamic-svg`）以及按需触发的可选运行时集成（`what-im-doing`、`mellow-player`），未配置时零额外请求与载荷。

---

## 快速开始

请将 [`My-Shirone-Plugins`](https://github.com/ArchivalEra/My-Shirone-Plugins) 克隆到本仓库的同级目录，以确保 `link:../My-Shirone-Plugins/plugins/*` 工作区链接正常解析，随后安装依赖并构建插件：

```bash
git clone https://github.com/ArchivalEra/My-Shirone-Plugins.git ../My-Shirone-Plugins
pnpm install
pnpm plugins:build
pnpm dev
```

---

## 常用命令

```bash
pnpm plugins:build                                       # 构建同级 @shirone-plugins/* 插件包
pnpm dev                                                 # 启动本地开发服务器（默认为自包含 local 内容模式）
pnpm exec astro check                                    # 运行 Astro + TypeScript 类型诊断
pnpm exec biome ci ./src ./shirones/scripts ./shirones/pages # 运行 Biome 代码风格与静态检查
pnpm build                                               # 构建静态站点输出至 dist/
pnpm test                                                # 运行 Playwright 冒烟测试
pnpm license:emit                                        # 生成滚动更新的 l2.1 第三方许可证清单
```

---

## 目录架构

- `shirones/config/` 与 `shirones/user/user-config.ts`：主题配置模块及深度合并的个性化样式覆盖层。
- `shirones/scripts/`：官方 `shirones` 插件钩子（`markdown.ts` 挂载 `strip-first-h1` 与 `dynamic-svg`；`routes.ts` 替换 `/`、`/moments`、`/games`、`/projects` 路由）。
- `shirones/pages/` 与 `shirones/components/`：自定义 Astro 路由页面（`home.astro`、`moments.astro`、`games.astro`、`projects.astro`）及共享组件（`FeedMomentCard.astro`）。
- `src/components/` 与 `src/layouts/`：仅保留必要修改的最小化镜像覆盖组件（`Profile.astro`、`BannerStage.astro`、`Layout.astro`、`DisplaySettings.svelte`、`DeviceCard.svelte`、`MomentCard.svelte`、`ProjectCard.svelte`、`ProjectSection.svelte`、`UmamiRuntime.astro`）。
- `src/content.config.ts`：复用 `shirones/collections` Schema 的内容集合定义。
- `astro.config.mjs`：Astro 集成入口，串联 `shirones()`、`mellowPlayer()` 与可选的 `whatImDoing()`。
- `scripts/`：辅助脚本目录，覆盖同级插件构建（`plugins/`）、外部内容同步（`content/`）、追番同步（`anime/`）与许可证清单生成（`license/`）。

---

## 外部内容仓与可选集成

- **内容同步（`local` 与外部仓模式）**：未配置 `.env` 时默认处于自包含 `local` 模式，直接读取 `shirones/content/` 与 `shirones/config/data/`。如需从外部内容仓库拉取文章与配置，请复制 [`.env.example`](./.env.example) 为 `.env` 并设置 `CONTENT_DIR` 或 `CONTENT_REPO_URL`。
- **实时状态胶囊（`what-im-doing`）**：仅当环境变量中配置了 `WHAT_IM_DOING_ENDPOINT` 时启用。
- **视频播放表面（`mellow-player`）**：存在 `/vendor/mellow-player.js`（或配置了 `MELLOW_ENGINE_URL`）时按需加载高级引擎，否则自动回退至原生 `<video>` 表面。

---

## 致谢与许可证

- 本仓库许可证：[MPL-2.0](./LICENSE)（第三方 MIT、OFL-1.1 与 CC-BY-4.0 声明保留于 [`public/THIRD_PARTY_LICENSES.txt`](./public/THIRD_PARTY_LICENSES.txt)；可通过 `pnpm license:emit` 生成滚动 `l2.1` 清单）。
- 上游主题：[LyraVoid/Shirone](https://github.com/LyraVoid/Shirone)（npm 包 `shirones`，MIT）
- 配套插件：[ArchivalEra/My-Shirone-Plugins](https://github.com/ArchivalEra/My-Shirone-Plugins)（MIT）
