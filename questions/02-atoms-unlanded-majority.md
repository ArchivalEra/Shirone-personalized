# 02: 65 个原子里 34 个未落地（landed=false）——已因架构切换至 shirones 包模式而结案

**What to build:** 原议题要求裁决 fork 主题仓内 `src/components/atoms/manifest.json` 的未落地原子。

2026-12-05 起，`Shirone-personalized` 已清理重置为 `shirones@0.1.7` npm 包模式（说明见 `HISTORY.md`），仓库不再 fork 上游 `src/components/atoms/` 与 `manifest.json`，仅在 `src/` 保留少量窄覆写。

**Settling:** `python3 -c "import json,os,sys;p=json.load(open('package.json',encoding='utf-8'));ok=not os.path.exists('src/components/atoms/manifest.json') and 'shirones' in p.get('dependencies',{});print('package_mode_retired_atoms=%s' % ok);sys.exit(0 if ok else 1)"` -- rc=0 => forked atoms manifest retired in favor of shirones package dependency; rc!=0 => forked atoms manifest still present or shirones dependency missing

**Status:** resolved
