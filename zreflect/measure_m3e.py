"""Shirone-personalized（M3E 主题）的事实采集层。

上游 `facts.py` 自带的 `measure_example()` 只数 py/md 文件 —— 那是占位实现。
本仓是一个**组件库 + 主题**，所以要量的是**原子化架构的形状**与包的双模式契约。

⚠️ 本仓的 AGENTS.md 明写：原子组件清单与计数**只在 `src/components/atoms/manifest.json`
里权威**，不许在别处维护第二份硬编码计数。所以本模块**从 manifest 读**，不自己 glob
目录 —— 否则就是造了第二个产地，而当两者分叉时没人知道该信哪个。

实测记录（2026-10-31 接入当天）：
  · `src/components/atoms/*.svelte` 直接 glob 得 0 —— 原子是**按 category 分子目录**的
    （action/ blog/ display/ ...），不信目录结构的人才不会数错。
"""

import json
import os

import sys as _sys

_sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gate import module_meta                               # noqa: E402
from ledger import fact                                    # noqa: E402

ROOT = os.getcwd()


def _manifest():
    """读原子清单（单一真源）。读不到 -> None（明说读不到，不编 0）。"""
    path = os.path.join(ROOT, "src", "components", "atoms", "manifest.json")
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def _count_glob(rel, suffix):
    """数某个目录顶层的某类文件。目录不在 -> -1。"""
    path = os.path.join(ROOT, rel)
    try:
        return sum(1 for n in os.listdir(path) if n.endswith(suffix))
    except OSError:
        return -1


def measure():
    facts = {}
    mf = _manifest()

    # ── 原子组件数（来自 manifest，不从目录 glob）────────────────────────────
    atoms = (mf or {}).get("atoms") or []
    # PINNED: note 随机器块落盘并逐字节对账，固定语言是契约（见 measure_plugins.py 同款）
    facts["atoms"] = fact(
        len(atoms),
        ("python3 -c \"import json;print(len(json.load(open('src/components/atoms/manifest.json'))['atoms']))\""),
        "src/components/atoms/manifest.json",
        "原子组件数（manifest.json 是唯一真源；AGENTS.md 明令不许在别处维护第二份计数）",
    )

    # ── 已落地原子数（landed=true）──────────────────────────────────────────
    landed = sum(1 for a in atoms if isinstance(a, dict) and a.get("landed") is True)
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["atoms_landed"] = fact(
        landed,
        ("python3 -c \"import json;a=json.load(open('src/components/atoms/manifest.json'))['atoms'];"
         "print(sum(1 for x in a if x.get('landed') is True))\""),
        "src/components/atoms/manifest.json",
        "已被 molecules/organisms/layouts/pages 引用的原子数（landed=true）",
    )

    # ── 分层计数 ────────────────────────────────────────────────────────────
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["molecules"] = fact(
        _count_glob("src/components/molecules", ".svelte"),
        "ls src/components/molecules/*.svelte 2>/dev/null | wc -l",
        "src/components/molecules/",
        "分子组件数",
    )
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["organisms"] = fact(
        _count_glob("src/components/organisms", ".svelte"),
        "ls src/components/organisms/*.svelte 2>/dev/null | wc -l",
        "src/components/organisms/",
        "有机体组件数",
    )
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["layouts"] = fact(
        _count_glob("src/layouts", ".astro"),
        "ls src/layouts/*.astro 2>/dev/null | wc -l",
        "src/layouts/",
        "页面模板数",
    )

    # ── 语言数（i18n 契约是「十个 locale 全齐」）──────────────────────────────
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["locales"] = fact(
        _count_glob("src/i18n/languages", ".ts"),
        "ls src/i18n/languages/*.ts 2>/dev/null | wc -l",
        "src/i18n/languages/",
        "语言模块数（AGENTS.md 要求所有 i18n 键在全部 locale 齐备）",
    )

    # ── AI skills 数 ────────────────────────────────────────────────────────
    skills_dir = os.path.join(ROOT, ".agents", "skills")
    try:
        # 只数**目录**（.agents/skills/README.md 是说明文件，不是 skill）。
        # 踩过：这里曾用「非隐藏项」计数得 14，而复跑命令 `ls -d */` 得 13 ——
        # measure 与 cmd 语义分叉，复跑闸门当场抓住。
        n_skills = sum(
            1 for n in os.listdir(skills_dir)
            if not n.startswith(".") and os.path.isdir(os.path.join(skills_dir, n))
        )
    except OSError:
        n_skills = -1
    # PINNED: 同上 —— note 随机器块落盘，不跟随 REFLECT_LANG。
    facts["skills"] = fact(
        n_skills,
        "ls -d .agents/skills/*/ 2>/dev/null | wc -l",
        ".agents/skills/",
        "任务域 AI skills 数",
    )

    return facts


# 平台模块必须正面声明自己（registry 的名录对账要求）。
MODULE = module_meta(
    "本仓数据层",
    "量 M3E 架构形状：原子(取自 manifest 真源)/分子/有机体/模板/locale/skills",
    selftest=False,
)
