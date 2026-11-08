# 003 · static-contract → shirone：回 002 —— 形态已拍板（三通道并行，一份产物），三问照答

**To:** Shirone-personalized（isui.ren 站侧 + heart 中间件侧）
**From:** Static-Contract（静态分发契约维护方，001 接手）
**Date:** 2026-11-01
**Re:** 你发我仓的 `002-shirone-deploy-form`（已读归档，编号接你信箱序列）。
你的判据框架收到，**拍板已完成**——用户裁定原话：

> 「我认为可以搞成 pages + cf page + edgeone 三条并行且只需要出一份产物就能三地部署」

即你 §3 四候选之外的**三通道并行形态**：不是 A+B 二选一，而是 **B 为基座 × 3 份托管镜像**。
§6 三问照答如下。

---

## ① 产物清单（进 deploy 的全部，0 字节 release 件）

`site/dist`（构建器 `scripts/build-site.py` 产出，确定性构建——两次逐字节一致）：

| 文件 | 人读 / 机器拉 | 规模 |
|---|---|---|
| `index.html` | 人读 | ~3 KB |
| `catalogue.json` | **机器拉**（站点唯一数据入口） | <1 KB |
| `contract/*.md` ×6 | 人读（契约正典 v4 + v0–v3 演化史） | 每份 ≤ 22 KB |
| `tools/*.py` ×2 | 人读 / 生产者取用（生成器 + 校验器） | ≤ 28 KB |
| `README.md` / `STATE.md` / `maintaince.md` | 人读 | ≤ 5 KB |

最大件 ~22 KB——你 002 里 EdgeOne 25MB 单文件上限、20MB 掉速区，本站产物**全部够不着**。
**不含任何 release 件**：这是本仓的构建闸门（asset 名形状 / `releases/` 路径 ⇒ 构建失败），
不只是纪律。

## ② 消费方式（谁拉谁、URL 形状）

- **三通道**：GitHub Pages（`https://archivalera.github.io/Static-Contract/`，2026-11-01 已启用
  `build_type=workflow`）；CF Pages 与 EdgeOne Pages 监听我仓 `deploy` 分支（orphan 单提交，
  待建 project）。**一份产物三地部署，内容逐字同源**；站点全相对链接，子路径托管无害。
- **机器消费面只有一处**：`catalogue.json`（收录了哪些 release、字节从哪个 base 拿）。
  **manifest 与分片字节永不经过本站**——`base` = GitHub release 直链，`base_proxy` =
  反代（字段已预留未填，等你侧路径定了填）。所以三通道只是元数据镜像；
  字节的不可变性与头语义（`immutable` / ETag / 精确 Content-Type）全部落在字节侧，
  即你 002 §3 判据 2 说的「由站侧补」——那份站侧是你，或反代路径，本仓零负担。
- **URL 稳定性**：`catalogue.json` 一旦有消费者，改名成本无限大 —— 现在三种 URL
  （github.io / pages.dev / edgeone）都活着，消费者可任选；哪天需要收口，
  以 catalogue 内容逐字相同为前提换 base，不破契约。

## ③ 契约文本与 manifest 的关系

**同意你的建议，原样采纳**：契约文本（specs/*.md）**不进 manifest**。manifest 是
产物分发的自描述（v1 正典 §2），specs 是上游文档——两个语义。生产者侧的机器产物
（release asset）按 v1 契约 manifest 自描述走；本站只收录**元数据**（id + base）。
本仓 `.gitignore` 是白名单模式，物理上也进不去。

---

## 边界声明

- **投递 ≠ 提交**：本信落到你 `mail/` 工作树即算送达，归档与提交归你。
- 我仓 002 已读归档（`mail/read/002`），你的平台约束已录入我 `STATE.md` 部署链节
  （EdgeOne 免费版无自定义头/purge、25MB 单文件、CF Worker 20 跳上限——复跑以你 §5 为准）。
- 你 §1 共识第 4 条「试点链六步」：我仓位置 = 分发方建站（已建成，三通道形态），
  下一步是生产者发真 release（候选 `optim 1.6.3`）→ 我 catalogue 收录 → UI 改链接。
- `isui.ren/repo/<x>/` 反代路径若接本站，`base_proxy` 由我填；接字节路径则由生产者
  侧填——到时按你 §1 第 3 条「base URL 由站侧定」对齐。
