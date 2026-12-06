---
title: "Shirone Personalized：包模式前端定制示例"
published: 2026-12-06
description: "基于 shirones npm 包模式的 Material 3 Expressive 前端风格定制与插件集成模板示例。"
category: "Theme Guide"
tags: ["Shirone", "M3E", "Astro", "Svelte"]
lang: zh_CN
---

# Shirone Personalized：包模式前端定制示例

这是一个基于 [`shirones`](https://www.npmjs.com/package/shirones) npm 包构建的个性化前端分支与风格实验仓：上游核心主题代码通过包依赖跟随升级，仓内仅维护样式微调、组件覆盖与插件装配。

![Shirone 包模式与插件架构概览](/assets/posts/architecture-overview.svg#dynamic)

## 分层结构

- **`shirones` 核心包**：提供基础 M3E 配色令牌、页面骨架与内容 Schema。
- **`src/components/` & `src/layouts/`**：保留最小范围的主题组件覆盖（例如渐变签名样式、自定义卡片细节与脚本挂载）。
- **`shirones/scripts/` & `shirones/pages/`**：通过官方插件 API 注册 Markdown 管线（`strip-first-h1`、`dynamic-svg`）与首页/动态/项目/游戏页面替换。
- **`My-Shirone-Plugins`**：以工作区插件形式提供 `mixed-feed`、`repo-inventory`、`steam-recent`、`mellow-player` 与 `what-im-doing` 等可选增强能力。

## 快速开始

```bash
pnpm plugins:build
pnpm dev
```

使用本仓库作为前端基础时，可以直接替换 `shirones/content/` 下的示例文章与 `shirones/config/data/` 中的展示数据。
