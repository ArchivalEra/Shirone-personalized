# 02: 65 个原子里 34 个未落地（landed=false）

**What to build:** 逐条裁决这 34 个未落地原子——要么接进 molecules/organisms 让它 `landed=true`，要么按 manifest 的 tier 判它该退役并从清单删除。

台账键 `atoms`=65、`atoms_landed`=31 —— 意味着 **53% 的原子没有被任何上层引用**。
本仓 AGENTS.md 明写原子清单的唯一真源是 `src/components/atoms/manifest.json`，
manifest 自带 `tier`（A=生产级 / B=库存级 / C=退役候选 / watch=观望）与 `landed` 字段，
所以裁决依据现成。

**为什么挂这条**：库存原子不是「未来的储备」，是**维护负担**——每次主题升级都要跟着改，
而没人用就没人发现它坏了。本仓同时要求 `npx astro check` 0 errors，未使用的组件会累积
类型漂移。

**Settling:** 不存在 —— **第一交付物就是「manifest 里每个原子的 tier 与 landed 自洽」**：
C 级要么删要么升 A，B 级要么给出明确落地去向（并在 manifest 注明）要么降 C。

**Status:** ready-for-agent
