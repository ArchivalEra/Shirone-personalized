"""Fact collector for Shirone-personalized (shirones package-mode deployment).

Measures package-mode composition: shirones package version, shirones/scripts/
plugin count, custom shirones/pages/ route replacements, and narrow src/
component/layout overrides.
"""

import json
import os
import sys as _sys

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sys.path.insert(0, os.path.join(_ROOT, "zreflect"))
from facts import fact  # noqa: E402
from gate import module_meta  # noqa: E402


def _count_files(rel_dir, exts, *, recursive=False):
    """Count regular files matching suffixes `exts` under `rel_dir`."""
    base = os.path.join(_ROOT, rel_dir)
    if not os.path.isdir(base):
        return 0
    total = 0
    for _root, _dirs, files in os.walk(base):
        for name in files:
            if name.startswith("."):
                continue
            if name.endswith(exts):
                total += 1
        if not recursive:
            break
    return total


def _shirones_version():
    """Read declared shirones package version from package.json."""
    try:
        with open(os.path.join(_ROOT, "package.json"), encoding="utf-8") as fh:
            pkg = json.load(fh)
        return str(pkg.get("dependencies", {}).get("shirones", "missing"))
    except (OSError, ValueError):
        return "missing"


def measure():
    """Collect package-mode architecture facts."""
    return {
        "shirones_version": fact(
            _shirones_version(),
            "python3 -c \"import json;print(json.load(open('package.json'))['dependencies']['shirones'])\"",
            "package.json",
            "Declared shirones npm package version in package.json",
        ),
        "script_plugins": fact(
            _count_files("shirones/scripts", (".ts", ".mts", ".js", ".mjs")),
            "python3 -c \"import os;print(sum(1 for f in os.listdir('shirones/scripts') if f.endswith(('.ts','.mts','.js','.mjs')) and not f.startswith('.')))\"",
            "shirones/scripts/",
            "Official shirones plugin scripts registered at Astro setup",
        ),
        "custom_pages": fact(
            _count_files("shirones/pages", (".astro",), recursive=True),
            "python3 -c \"import os;print(sum(1 for _,_,fs in os.walk('shirones/pages') for f in fs if f.endswith('.astro')))\"",
            "shirones/pages/",
            "Custom route replacement pages under shirones/pages/",
        ),
        "theme_overrides": fact(
            _count_files("src/components", (".astro", ".svelte"), recursive=True)
            + _count_files("src/layouts", (".astro",), recursive=True),
            "python3 -c \"import os;print(sum(1 for d in ('src/components','src/layouts') for _,_,fs in os.walk(d) for f in fs if f.endswith(('.astro','.svelte'))))\"",
            "src/",
            "Minimal component and layout overrides in src/components and src/layouts",
        ),
        "workflows": fact(
            _count_files(".github/workflows", (".yml", ".yaml")),
            "python3 -c \"import os;print(sum(1 for f in os.listdir('.github/workflows') if f.endswith(('.yml','.yaml'))))\"",
            ".github/workflows/",
            "GitHub Actions workflow files",
        ),
    }


MODULE = module_meta(
    "Shirone-personalized data layer",
    "measure package-mode shirones version, plugin scripts, route pages, and narrow overrides",
    selftest=False,
)
