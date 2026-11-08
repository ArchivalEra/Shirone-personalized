# Handoff · 2026-11-08（ZCode 弃用前交接）

> 用户正在搬迁，ZCode 即将弃用。本文档写给**下一个环境的新会话**：从这里接手本会话管辖的一切。
> 写完保存在 `/tmp`（本 skill 约定）——**但 tmp 不持久，用户会把它挪到持久位置**；持久副本同时落在
> `/mnt/hdd/zcode-projects/Shirone-personalized/docs/handoff-2026-11-08-jurisdiction.md`。

## 0. 管辖范围（用户 2026-11-07 明确裁定，硬边界）

**本会话只管辖：**

| 仓 | 路径 | 角色 |
|---|---|---|
| `Shirone-personalized` | `/mnt/hdd/zcode-projects/Shirone-personalized` | 本会话自己的仓（台账/文档/mail 收发） |
| `My-Shirone-Plugins` | `/mnt/hdd/zcode-projects/My-Shirone-Plugins` | 插件仓（Einfacht 已升级新版） |
| `isui.ren-Bahnhof` | `/mnt/hdd/zcode-projects/isui.ren-Bahnhof` | 站点波浪动画（**零 Einfacht 接入**，裁定不变） |
| `isui.ren-heart-main` | `/mnt/hdd/zcode-projects/isui.ren-heart-main` | 站点心脏源码仓（无 Einfacht；分支 `main-wip` 推 `origin/main`） |

**明确不管辖**（集群其他会话的产地，**只有投信权**，不提交不推送不改文件）：
`Static-Contract`、`Octave-Extra-Content`、`Octave-Full-Wasm`、`Octave-UI`、
`OpenModelica-Full-Wasm`、`LLVM-wasm`、`Einfacht`（机制层上游，只读）、
`My-Shirone-Plugins` 之外的所有其他仓。

**本会话曾因越界被纠正过**：2026-11-07 派子代理整改了范围外的 6 个仓，用户终止并纠正
（"Static-Contract、Octave集群都不是你的管辖范围"）。越界改动已全部还原
（LLVM-wasm 42 个文件 checkout+clean 还原；其余仓非 mail 改动=0；Einfacht 上游零改动）。
**新会话绝不再犯**：信箱只有 `mail-read.py` 读信/落信权，读信前判 `To:`，投信只落文件不 commit。

## 1. 管辖内各仓当前状态（2026-11-08 实测）

### My-Shirone-Plugins（main == origin/main @ `61f1ee4`）
- Einfacht 机制层**已升级到上游 `b580052`**（128 文件 + hooks 单入口 + `Einfacht.env` 迁仓库根）。
  3 提交：`33a19aa`/`9c46fa5`/`61f1ee4`。闸门 9 ran / 0 failed；harness selftest 7 PASS；
  插件测试 0 失败；tsc 9/9。
- ⚠️ **使用注意**：env 现在在仓库根。交互式加载 = `set -a; . ./Einfacht.env; set +a`；
  旧习惯 `. reflect-hooks/einfacht-env.sh` 在 `bash -c` 下 `$0` 解析会静默拿空旋钮（上游已知怪癖，
  git hooks 不受影响）。
- GitRoll 第二轮（2026-11-07）：92 条明细（A 48 / B 44 / C 0），issue #8 已派单**未整改**。
- 详细处置记录：`docs/einfacht-2026-11-07-assessment.md` §3 A 行。

### isui.ren-Bahnhof（main == origin/main @ `3daf68c`）
- GitRoll 第二轮：逐条明细 0 条，评级 A（`measures.code_smells=11` 但 `/issues`=0，
  GitRoll 度量与明细不一致，已如实记在 issue #1，**不派单**）。
- 无 Einfacht（禁中文与机制冲突，10-31 裁定）。

### isui.ren-heart-main（分支 `main-wip`，推 `origin/main`；HEAD `ace11983` 已推）
- 近期大动作全在 `docs/`：`edgeone-rules-verified-config.md`（EO 规则引擎可工作配置 + 三坑）、
  `edgeone-ticket-upstream-follow-redirect.md`（工单结案：根因是规则**合并**不是 Host 头，不需提工单）。
- `static.isui.ren` 的 CORS/CORP 修复在 **EO 控制台**（两条规则 `release-cors-acao`/`release-corp`），
  不在任何仓文件里——zone `zone-3taqnjqfr1zo`。
- pre-push 有"三语 README 同批"闸门（`REFLECT_READMES=README.md,README.en.md`）：
  **每次推送的改动集必须含两份 README**，否则被拒。CI 侧 readme-sync.yml **不存在**（注释已如实更正）。

### Shirone-personalized（本仓，HEAD `604ed86`，工作区有 mail 归档移动未提交）
- 未提交内容全是 mail 归档移动（`mail/` → `mail/read/`）+ 新文档。**下会话先提交这批**。
- 关键台账（都在 `docs/`）：`gitroll-2026-11-07-progress.md`（GitRoll 第二轮进度）、
  `einfacht-2026-11-07-assessment.md`（Einfacht 评估 + 范围裁定）、
  `handoff-2026-11-05-power-cut.md`（上一次断电交接，已全部收尾）、
  `spec-gitroll-remediation.md`（GitRoll 整改方法论）。

## 2. 跨集群关系速查（只读参考，不是管辖）

- `ArchivalEra/trash-can@gitroll/<日期>/`：GitRoll 扫描明细存档（私有仓）。抓取方法见
  `gitroll-2026-11-07-progress.md`（桌面 Chromium + 登录态 + `/api/repo-scan/<id>/issues` 分页）。
- mail 协议：`scripts/mail-read.py` 读信=打印+归档 `mail/read/`；投信=只落对方 `mail/` 文件、
  判 `To:` 是否指名本仓、不 commit。**违反会被移出 Octave 联系群。**
- 最近的信件链（已读归档）：`015`/`016`（SC worker 验收+版本勘误 `ec05082f`）、
  `017`/`018`（UI CORS 修复验收 + 重部署请求）、`019`（**UI 已把 PR #27 合 main、Pages 绿、
  S9 真站复验 PASS**——018 的重部署请求已闭环，无需我方动作）。
- EO 线上状态：`static.isui.ren` 7 条规则（含 2 条 CORS）工作正常；`isui.ren` 真 404 已上线；
  CF 备线 worker 源码已收编进 `Static-Contract/worker/`（他们管辖）。

## 3. 未完成事项（下会话待办）

1. **提交本仓工作区**：mail 归档移动 + 两份新 docs（`git add -A && git commit`，conventional commits）。
2. **My-Shirone-Plugins GitRoll 整改**：A 48 / B 44 未动（issue #8）。
   方法论：`Shirone-personalized/docs/spec-gitroll-remediation.md`（一条规则一次提交、
   测试闸门全绿、B 档带理由、清零为准）。注意：该仓现在 pre-commit 会跑新版 i18n/lint 闸门。
3. **低优先**：`isui.ren-heart` 部署仓本地 `deploy` 分支领先 origin 26 落后 1（历史遗留，非本会话产物），
   若要清理先与用户确认。
4. **环境变化警告**：用户搬迁中、ZCode 弃用——本会话的路径习惯
   （`/mnt/hdd/zcode-projects/*`、代理 `http://127.0.0.1:2080`、桌面 Chromium CDP 9333）
   在新环境可能全部变化，接手后先重建事实再动手。

## 4. 安全红线（原样继承，违反不可逆）

- 凭据只走 env/secrets，绝不入任何仓（isui.ren-heart 是 PUBLIC 仓）。
- **绝对不能装 warp**（已彻底卸载）。
- 自研代理协议细节不外传；个人 skills 页 URL 不上任何报名/公开材料；
  曾误贴的 ASR 研究文档永不提及。
- 长任务后台跑；验证用真实浏览器（用户自己验 UI）；headless 验证已停用。
- 不刺探别人仓库；投递 ≠ 提交；在别人干活的仓不帮忙提交。

## 5. 建议加载的 skills（新会话）

- `handoff`（本文档的方法论来源）
- `implement`（整改类任务；内含先 TDD 后 code-review 的纪律）
- `mail 协议`无 skill——规则在 `Shirone-personalized/AGENTS.md` 的「跨仓信箱」节，**必读**。
- 浏览器类任务（GitRoll 抓取等）：新环境自带什么用什么，本会话用的是桌面 Chromium + CDP，
  **不是** ZCode 内置 browser（用户明确 GitRoll 登录态只允许在用户自己的浏览器里）。

## 6. 本会话遗留的资产位置

| 资产 | 位置 |
|---|---|
| GitRoll 第二轮 18 仓明细 | `trash-can@gitroll/2026-11-07/`（18 md + `_raw.json`，commit `c7062c1`） |
| GitRoll 抓取脚本 | 已删（`/tmp/cdp-*.mjs`）；方法记录在 `gitroll-2026-11-07-progress.md` |
| 本会话全部文档 | `Shirone-personalized/docs/`（4 份关键台账见 §1） |
| EO 控制台规则 | zone `zone-3taqnjqfr1zo`（不在任何 git 里，改前先看 `edgeone-rules-verified-config.md`） |
