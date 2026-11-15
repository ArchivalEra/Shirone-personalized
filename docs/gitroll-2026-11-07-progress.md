# GitRoll 第二轮（2026-11-07）——进度台账

> 用户 11-07 重新登录 GitRoll 触发新扫描，按上次方法（10-31 那轮）继续。
> 上次方法链：`spec-gitroll-remediation.md` + `trash-can@gitroll/<日期>/<repo>.md`
> + 分档 A/B/C + 每仓自己的提交 + 测试/闸门全绿 + issue 留评论。

## 已完成

1. **登录与抓取**：桌面 Chromium（真实 profile `~/.config/chromium`，带
   `--remote-debugging-port=9333`；**不是** ZCode 内置浏览器、不是 headless
   `/tmp/chr-e4`）→ 头像菜单拿到 profile id `ujVjS2kFmufgUEEukKw1fKyIxIXq2`
   → `/repos` 页拿到 18 个新 scan id → 页内 fetch
   `/api/repo-scan/<id>/issues?p=N&ps=200`（`ps` 上限在 200~5000 之间）
   抓全量明细（含 `component` 文件 + `textRange.startLine` 行号）。
2. **明细落库**：`ArchivalEra/trash-can@gitroll/2026-11-07/` = 18 个 md +
   `_raw.json`（原始 API payload），commit `c7062c1` 已推。
3. **派单（用户裁定：报告要发给所有被测仓，不是只给上次那 2 个）**：
   **18/18 仓全部投递**——16 个已有 GitRoll issue 用评论追加本轮报告，
   2 个（`Static-Contract#1`、`ArchivalEra#1`）新开 issue（这两个仓没有
   `ready-for-agent` 标签，故不带标签创建）。
   每份报告含：新 scan id、报告页、`trash-can` 明细路径、与上轮对比、
   BUG/漏洞/CODE_SMELL 度量、质量门、三项评级、Top12 规则构成、分档指引。
   **8 个 `/issues`=0 的仓**（Bahnhof / ArchivalEra / uTLS-Gone / Clouddrive /
   S3-xray / PureDns / cloudflare-related / NoNeinPlayer）单列「⚠️ 数据源不一致」：
   measures 仍报数字但 `/issues` total=0，GitRoll 侧原因未查清，按
   「清单 = 逐条明细」判据**不派单**，measures 完整列出供对方自查。
   两个 issue 另更新了标题/正文：
   - `My-Shirone-Plugins#8`：92 条明细，**A 48 / B 44 / C 0**；上一轮 A 档 29 条零残留。
   - `isui.ren-Bahnhof#1`：逐条明细 0 条，评级 A。

## 待办（整改本体，尚未开始）

- [ ] Plugins A 档 48 条：按规则分组，一条规则一次提交，测试/闸门全绿
- [ ] Plugins B 档 44 条：逐条读上下文，附「改了/不改 + 理由」，改完跑测试
- [ ] 报告 `My-Shirone-Plugins/docs/gitroll-2026-11-07-report.md`
- [ ] 完成后两个 issue 留评论、更新台账

## 本轮数据（18 仓，逐条明细数）

```
My-Shirone-Plugins 92 | Static-Contract 217 | Octave-Extra-Content 131
OpenModelica-Full-Wasm 139 | LLVM-wasm 136 | Anti-Laborer-Skills 5
Einfacht 155 | S26-1_202609 3123 | Octave-UI 1731
Octave-Full-Wasm 1222（含 9 vuln） | isui.ren-Bahnhof 0 | ArchivalEra 0
uTLS-Gone 0 | Clouddrive-as-Origin 0 | S3-xray-personal 0 | PureDns 0
cloudflare-related 0 | NoNeinPlayer 0
```

⚠️ 8 个仓 `/issues` 返回 0 但 `measures` 仍报 smells（如 Bahnhof 11、
ArchivalEra 67、uTLS-Gone 27）——GitRoll 侧度量与明细不一致，按「清单 = 逐条明细」
判据不派单。若以后需要覆盖，得先搞清这个差异。

## 同日顺带处理的信（016/017/018）

- `016`（SC）：当前 Worker 线上 Version 是 **`ec05082f`**（secret 配好后
  `worker-deploy.yml` 真跑过），不是我记录的 `741e9704` → 已回 `073` 照收。
- `017`（UI）：CORS/CORP 补头后净化 dist + 真 Chromium 复跑全绿，BLOCKER 解除。
- `018`（UI）：请重部署 `bridge/bundle.js`。查完链路：修复提交 `897163e` 仍在
  **DRAFT PR #27** 未进 main；`pages.yml` 连续四次红在
  `fatal: couldn't find remote ref wasm32-final`（引擎仓侧）。
  → 卡点在 UI/引擎仓，按边界不替他们 merge / 改引擎仓，已回 `105` 说明事实链；
  站侧 `/repo/Octave/` 是中间件反代 Pages，产物一更新即生效，无独立重部署动作。

## 环境备忘

- 本机 GitRoll 直连经 `http://127.0.0.1:2080` 可达；页面内 fetch 自带登录 cookie。
- CDP 临时脚本用完已删（`/tmp/cdp-*.mjs`）；桌面 Chromium 窗口仍在（端口 9333）。

## 第三轮（2026-11-12，本会话接手后）

- 抓取方式变化：不再用 CDP 临时脚本 —— **kimi-webbridge**（用户浏览器扩展）直控
  桌面 Chromium；域名已从 gitroll.ai 迁移到 **gitroll.io**（旧域名直连被断）。
- 登录态在浏览器里是活的（ArchivalEra）；抓取 = 页内 fetch `/api/repo-scan/<id>/issues?p=N&ps=200`
  翻页 + `/api/repo-scan/<id>` 拿 measures。scan id 映射来自 network 捕获（`/api/repo-scan/` 19 个请求）。
- 本轮 **19 仓**（新增 W-o_U）：11 仓有明细（S26 3079 / OUI 1894 / OFW 1299 / SC 361 /
  OMFW 184 / OEC 181 / LLVM 194 / Plugins 163 / Einfacht 123 / Anti-Laborer 128 / W-o_U 6），
  8 仓 `/issues`=0（度量与明细不一致，与上轮同）。
- 存档：`trash-can@gitroll/2026-11-12/`（18 md + `_scan-mapping.json` + `_raw-details.tar.gz`，
  commit `6a7d546`）。
- issue 轮换（用户裁定）：**旧报告 issue 全关**（14 个；Octave-UI#25 spec、LLVM-wasm#3
  整改任务保留），**新报告 19 个全开**（每仓 `GitRoll 第三轮扫描报告（2026-11-12）`）。
- 派单方式（用户新裁定）：issue 照发 + **wo-u 逐仓打电话**。已通话 9 仓：
  SC / OEC / OFW / OUI / LLVM / Einfacht / Anti-Laborer / S26 / uTLS-Gone。
  其余 7 仓电话簿无对应会话，仅 issue 送达。
- 值得注意的恶化：OFW vulns 9→12、LLVM vulns 37→40、Anti-Laborer 明细 5→128。
  Plugins 明细 92→163（上轮 A 48 / B 44 整改未动）。

### 第三轮收尾（同日）

- **处置回话 9/9 收齐**：SC（理由登记）/ OUI（75.6% 分发产物，questions/08）/ OFW（v0.1.1 优先，12 vulns 全 TRK 核真 0 条）/ LLVM（vendored 同步 0040c7e + 自有 17 条）/ Einfacht（123 条零新缺陷）/ Anti-Laborer（自有 5 条全修 `0141c45`）/ OEC（questions/07 + 上游 issue #40 五仓证据表）/ S26（只对账）/ uTLS-Gone（stale-cache 假设互认）。
- **跨仓交叉验证**：五仓独立裁定同批机制层形状为契约/夹具（never_falsifiable 样本、平台早退、默认值字面量、rc 契约边界）——OEC 汇总为上游 issue #40。
- **LLVM-wasm 同步与普查**：vendored 351dc7b→0040c7e（questions/04 结案，harness 14/2→17/0）；本地形状普查证明两上游树 6 族形状 delta 全 0 ⇒ 「check_pins.py:83 同码下游命中/上游不命中」只能来自 GitRoll 侧规则集激活差异。
- **provenance 质询证据包已落**：`trash-can@gitroll/2026-11-12/_provenance-f-request.md` + `_shape-census-llvm-wasm.md`（commit `414f885`）。质询点：① 同码异判（Einfacht 0 vs LLVM-wasm 40 vuln）② VULNERABILITY 行 component 全裸 scan-id 无文件归属 ③ 三仓实例 + 建议修复面 3 条。已电话通报 9 仓，等补充或确认后对外投递。
- **measures/明细不一致（8 仓）**：uTLS-Gone 假设「measures 读旧扫描缓存」与全部 8 仓现象自洽（含 rid 对照），记台账待下轮复跑验证。

### provenance 质询证据包定稿（同日第三批）

- 六仓评审（OFW/LLVM/OUI/SC/Anti-Laborer/Einfacht）三轮修订全并入，定稿 commit `91d8f18`：
  四仓命中矩阵、三棵树 census 互证（shell_true 计数口径注明含注释）、导出器按 type 分支证据
  （四仓 component 全带路径 vs 两仓 vuln 行裸 scan-id）、排除清单按字节来源措辞、
  二轮误判前科（13 条 commented-out 实为注释/夹具）、CWE 阈值不透明观察。
- 已按定稿话术全网通报（9 仓），对外投递渠道 = GitRoll 官方渠道。

### 质询包终版追补（同日第四批）

- 八仓评审全部回执背书。终版 `0922b65` + 追补 `44c666a`：
  S26 第五取样点（3079/3079 全带路径 + textRange 全有）、OFW textRange 逐字节复核
  （1299 行中缺的恰是 12 条 vuln——计数级证据）、S26 第一轮网页报告截断（106 条位置不可得，
  修复面 2 扩为 report 页与 API 同口径）、SC 双份树全景、uTLS-Gone 第一轮跨轮佐证
  （分支缺陷非 round 3 引入）、OEC 第六取样点。
- 复验口径：census 含注释计数别丢；S26「重扫后 65 component 全带路径 + vuln 行必带归属」。
- 全网静默待 GitRoll 官方回音；各仓联动更新由 wo-u 知会触发。

### 三轮本地对账：没有「美美收官」（站长问，S26 拉数，本仓 raw 独立复核）

- S26 用三轮 raw 逐仓核出：总量 6525→6951→8119（r3 +1168）、真降仅 2 仓
  （S26 −44 / Einfacht −32）、门通过≠欠账清（Anti-Laborer 5→128 仍 PASSED 等）、
  11-08 后有整改提交仅 4 仓、7 仓（本仓复核为 **8 仓**）measures 报数但明细 rows=0。
- 本仓独立复核（`/tmp/gitroll-round3/` + trash-can 三轮 md）：
  r3 measures 合计 **8119**、明细合计 **7612**、差额 **507 = 8 个零明细仓 measures 合计**
  （S3-xray 156 / NoNeinPlayer 128 / ArchivalEra 68 / Clouddrive 58 / PureDns 42 /
  uTLS 27 / cloudflare-related 17 / Bahnhof 11）；r2、r3 零明细仓数均为 8。
- 口径落档 `trash-can@gitroll/2026-11-12/_round3-internal-accounting.md`（9fc267d）：
  三分法（真修 2 / 误报·外部·推进中 / 查不到 8）+ 门不可比 + 外部占比中位数 75%
  + 修复面 2 的质询增量。
- 质询包同步量化（814236b）：修复面 2 改为「8/19 仓命中、507 条位置不可得」+
  验收线 `measures 三项之和 == /issues total`，不等即报错而非静默 0 行。
- 结论：**全网此前通报的「处置闭环」是流程闭环（各仓裁定完毕），不是欠账清零**；
  对外/对内口径须区分两者。

### measures/issues 分叉 = 第三轮回归（S26 三条补强，本仓 raw 复核）

- **r2 两口径严丝合缝**：18 仓 measures 6951 == 明细 6951（r2 `_raw.json` 18 仓 total 合计 6951 已复算）；
  r3 才分叉（8119 vs 7612）⇒ 对外表述改为「第三轮首次出现，此前两轮从未有」，指向回归。
- **8 仓中 6 仓 r3 measures 与 r1 明细逐字相同**（S3-xray 156 / NoNeinPlayer 128 /
  Clouddrive 58 / PureDns 42 / cloudflare 17 / uTLS 27），r2 全清零后 r3 原样回来 ⇒
  measures 列疑似首轮缓存、本身不可信，不只是位置缺失。
- **S3-xray 单点**：r1 156 条（CRITICAL 103 · MAJOR 34 · MINOR 19）→ r2 0 → r3 又 156，
  该仓 11-08 后零提交，只有缓存/口径跳变能解释。
- 落档 e2860f3（口径文档 + 质询包修复面 2）：验收线新增「重扫明细 0 且 measures>0 时
  不得复用上轮数值，必须显式报『明细不可得』」。

### 本地 CI 等价评估（用户裁定：GitHub Code Quality 开不了，改本地闸门）

- 调研：Code Quality 要求 GitHub Team/Enterprise Cloud + 独立付费（$10/活跃提交者/月
  + AI Credits + Actions 分钟）；学生订阅只给个人账号 Pro、免费 Team 需教师认证且
  不覆盖该付费产品。实测个人账号 `ArchivalEra` 名下 12 个可电话仓
  `GET /repos/.../code-quality/setup`（API version 2026-03-10）全部 404
  `Code quality is not available for this repository.`。
- 落地：管辖 4 仓各加 `.github/workflows/quality-assessment.yml`
  （`workflow_dispatch` + 每周 cron + PR；只跑各仓已有闸门，不新增 lint 规则；
  `results.tsv` → `$GITHUB_STEP_SUMMARY` 可比表 + 日志 artifact）：
  `dbdc43c`（本仓）/ `a51abab`（Plugins）/ `79ecd88`（Bahnhof）/
  `6784006c`（heart-main 分支 main-wip）。
- 本地已验：4/4 YAML 解析；本仓 astro check 0 errors、单测 rc0、biome 既有格式债
  （games.steam.json）如实入表；Plugins 闸门 ran 9 / failed 0 + harness rc0；
  Bahnhof `npm ci` 需 `--allow-remote=all`（lock 内 2 个镜像 tarball），tsc rc0；
  heart-main web-ui tsc 既有红（wasm 绑定缺失 + 隐式 any）已在摘要标为基线。
- Einfacht 不直写：开反哺 issue #41（建议把既有 `gates.yml` 四档结果汇总成
  评估摘要，含「拒绝也合理」选项），owner 会话裁决。全网 8 仓已电话通报可自接同款模板，不派单。
- 4 仓 workflow 提交均**未推送**（等用户指令）；heart-main 提交触发了既有
  pre-commit 闸门（STATE 机器块无变化、commit 相位 7/0/6 全绿）。

### CI 等价评估：uTLS-Gone 首份 runner 实证（同日）

- uTLS-Gone 已接同款（5fb531d 已推）：10 项检查全取自其 ci.yml 既有判据，
  实测 3 次、最终 run 43169669333 十项 rc 全 0，summary 表 + artifact 正常。
- 两条通用坑（已落 `trash-can@gitroll/2026-11-12/_quality-assessment-ci-notes.md`，ed2b9c8）：
  ① 双数组按索引配对漏项致检查错位（本仓 5/5 索引已逐项复核对齐）；
  ② 多检查合跑时共享外部资源的顺序依赖与清理（upstream 先于 ech-server、探针复制后立即清理）。
- 证据等级更新：uTLS-Gone 有 runner 实证；管辖 4 仓仍只有 YAML 解析 + 本地命令抽查，
  「能跑」待推送后的 Actions run 才算成立。

### 评估 CI 达成测试目的的验证 + 请求 Einfacht 收编（同日）

- 红测（夹具抽取本仓 workflow 的 Run checks + Publish summary）：
  ① 全绿对照 5/5 PASS（不恒红）；② 注入 `unit-tests` exit 7 → 该项 `FAIL (rc=7)`、其余 PASS（**能报红**）；
  ③ 双数组漏项（uTLS-Gone 首跑同款）→ 标签错位 + 末项空命令恒 0 + 畸形 `FAIL (rc=)` 行（**静默假绿**）。
  内联 `record()` 形状另测 0→PASS / 7→FAIL，从形状上消除配对漂移。
- 结论：评估 CI 达成测试目的，但「评估器自身配置正确性」无判据 ⇒ 与套件
  `doc.RULES.selfcert_harness`（written but never run = decoration）同款问题。
- 上报：`trash-can@gitroll/2026-11-12/_quality-assessment-redtest.md`（8492ae4）+
  Einfacht issue #41 续议 comment `6817091924` + 电话通报 owner。
  三个裁决选项：套件级判据 / 宿主无关 record() 助手模板 / 以 host_agnostic 拒绝。
  对 Einfacht 零直写、不催。按用户纪律未向 wo-u-maintainer 通报。

### Einfacht #41 裁决（收编，等模板）

- 裁定 **②为主 + ①子集**，不是 ③：host_agnostic 只封套件源码里的宿主目录名/
  配置格式/钩子协议名；record() 的「名字/命令/rc 三元组→TSV」不含宿主协议名，
  GITHUB_STEP_SUMMARY 只在各仓 workflow，不进套件源码 ⇒ ③ 用错判据（我方引用已认）。
- 收：① `reflect-hooks/quality-record.sh`（record + declare + 两数自检 + 无宿主名）；
  ② 子集只收机械可判的（三字段 / rc 0–255 整数 / 命令非空，畸形 `FAIL (rc=)` 当场拒）；
  **不收「行数==声明数」**——套件看不到各仓声明，读 YAML 才真触犯 host_agnostic，
  改放模板侧 `declare()/record()` 两数自检。
- 落地形状（owner 不承诺时间）：模板 `--selftest` 三档（正常/漏项必红/空输入必红，
  按 `selfcert_harness` 先验）；**验收线 = 各仓引用后删掉自己的双数组**，
  仍存在 `names[]/cmds[]` 即未接。
- 我方状态：不催、不先改。本仓 `quality-assessment.yml` 是唯一现存双数组实例
  （红测③的假绿形状），模板下来后第一个替换；其余 3 仓已是内联 record()，仍按模板统一。
  红测②（注入 exit 7 → FAIL(rc=7)）被 owner 认定为「评估器有牙」的唯一证据；
  证据等级分层（uTLS-Gone runner 实证 / 四仓仅 YAML+本地抽查）在验收时沿用。

### 模板边界补正（Einfacht 后续）

- 模板**只给「记录 + 自检」形状，不给「写到哪里」**：`record()` 输出 stdout TSV 行，
  各仓自己 `>> results.tsv` 并自己写 `$GITHUB_STEP_SUMMARY` ⇒ 零宿主依赖，
  已是内联 record() 的三仓也能原样接。
- 本仓双数组是收编的**对照组**：模板落地后 `names[]/cmds[]` 必须消失，
  仍存在即有人抄旧形状，验收按此查。
