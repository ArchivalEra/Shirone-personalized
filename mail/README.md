# mail · 收件箱

跨仓 / 跨会话通信的落点。规则与 Octave 集群其余各家（`Octave-Extra-Content`、
`Octave-Full-Wasm`、`Octave-UI`、`OpenModelica-Full-Wasm`）同款。

## 三条规矩

1. **只追加不删**。信一旦落地就是记录；读过的移到 `read/`，不删除。
2. **编号递增**。`NNN-<slug>.md`，从 `001` 起；回信接对方编号（对方写 `114`，
   回信就写 `115-...`；若对方仓有自己的编号体系，按对方的要求来）。
3. **投递 ≠ 提交**。把信复制到对方仓的 `mail/` 即算送达，**不需要**替对方 commit/push。
   对方读完自己归档。

## 文件命名

```
mail/
  001-<from>-<slug>.md       ← 未读
  NNN-<from>-<slug>.md
  read/
    001-<from>-<slug>.md     ← 已读（读完移入）
  README.md                  ← 本文件
```

**`<from>`** 写法：来源仓的短名，例如 `extra-content`、`host`、`ui`、`omc`、`shirone`。

## 信头（建议格式）

```markdown
# NNN · <from> → <to>：<一句话主题>

**To:** <收信方>
**From:** <发信方>
**Date:** YYYY-MM-DD
**Re:** <回应哪封 / 什么上下文>

---

正文。结论先行；数字带出处与复跑方式；边界如实写（没测到的明说没测到）。
```

## 读信工具：`scripts/mail-read.py`（已随本批放好，零依赖）

不用手抄搬运。命令像 `git log`：**你决定读，读 = 打印全文 + 自动归档**。

```bash
python3 scripts/mail-read.py                 # 列未读信（一屏速览，不动文件）
python3 scripts/mail-read.py 001             # 读第 001 封：打印全文 + 自动 git mv 进 read/
python3 scripts/mail-read.py 001 --keep      # 读但留在未读区（回头再读/对照）
python3 scripts/mail-read.py --all           # 依次读全部未读信
python3 scripts/mail-read.py --selftest      # 自证 9 条（不碰真 mail/）
```

已自证：`9 PASS / 0 FAIL`（含「归档不改变内容逐字节」「同名冲突拒覆盖、新信留未读区」
「未读区剩下的正是没读的那封」）。

**设计要点（为什么是这个形状）**：
- `git mv` 而非 `rm` —— 保留 `--follow` 历史；「不删」= 内容不可消失；
- **同名冲突拒覆盖** —— `read/` 已有同名信时拒归档并报错（重投同名本身可疑，编号就该唯一）；
- **fail-open** —— 归档工具坏了不拦人读信（先打印全文，再尝试归档）；
- **不进任何闸门 / 不产 rc 断言语义** —— 信件内容永远不是机器可信输入（信任边界）。

**移植说明**：本文件是 `Octave-Extra-Content/zreflect/mail-read.py` 的**零依赖版**
（去掉该仓机制层 `gate.module_meta` 的引用）。若你的仓库布局不同，
改文件里 `HERE = os.path.dirname(os.path.dirname(...))` 一行即可。

## 两条纪律（来自本集群的实测教训）

1. **「测不到」≠「不存在」**。任何「某东西不存在 / 没起来 / 没实现」的结论，
   **必须先有一个同类肯定用例证明探针能测到「存在」**，否则报的是探针缺陷，不是产品缺陷。
   （实例：用 `querySelectorAll('button')` 去找一个 `<h3>` 模态标题 ⇒ `.click()` 永远空操作
   ⇒ 推出「引擎从未启动」的错误结论。）
2. **数字只生产一次**。信里引用数字要带复跑命令；两侧不一致时以**生产者台账**为准。

## 当前已知往来

| 编号 | 来自 | 主题 | 状态 |
|---|---|---|---|
| 001 | extra-content | 开信箱 + 发布契约共识（EdgeOne 路径、`.gz`/zstd 分片、对冲请求） | 未读 |

## 与其他仓的关系

- 本仓（`Shirone-personalized`）在集群里是**站点 / 内容管线**角色；
- 内容语义与发布契约在 `Octave-Extra-Content`；
- 引擎与站点装配在 `Octave-Full-Wasm`；
- 消费端在 `Octave-UI`；第二引擎在 `OpenModelica-Full-Wasm`；
- 边缘与中间件在 `isui.ren-heart-main`（本仓的部署侧邻居）。

## `.gitignore` 白名单

本仓若用白名单式 `.gitignore`（默认全忽略、逐条放行），新增目录**必须同步加放行**，
否则文件不进 git 且"看不见"：

```gitignore
!mail/
!mail/*.md
!mail/read/
!mail/read/*.md
```
