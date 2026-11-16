/**
 * 特色页面数据解析与合并工具。
 * 遵循「配置管行为，数据管内容」原则：
 * 将 src/config/*Config.ts 的控制行为（disabledKeys、order 等）
 * 应用于 src/data/*.ts 的内容数据集合。
 */
import { devicesData } from "../data/devices.ts";
import { gamesData } from "../data/games.ts";
import { projectsData } from "../data/projects.ts";
import { skillsData } from "../data/skills.ts";
import { timelineData } from "../data/timeline.ts";
import type { DeviceItem, DevicesConfig } from "../types/devicesConfig.ts";
import type { GameItem, GamesConfig } from "../types/gamesConfig.ts";
import type {
	ProjectItem,
	ProjectsConfig,
	RepoInventoryFile,
} from "../types/projectsConfig.ts";
import type { SkillItem, SkillsConfig } from "../types/skillsConfig.ts";
import type { TimelineConfig, TimelineItem } from "../types/timelineConfig.ts";
import { repoNameFromRepository } from "./repo-utils.ts";
import { url } from "./url-utils.ts";

/**
 * 站点图标不再查表：`repo-inventory` 在构建期探测每个仓库发布站点的
 * `<link rel="icon">` 并内联成 data URI（`RepoState.siteIcon`）。此前的
 * `SITE_FAVICONS` 手写映射已删除——加一个站点不需要改这段代码。
 */

/**
 * 构建期仓库清单（`@shirone-plugins/repo-inventory` 的 CLI 产出，不进 Git）。
 *
 * 放在**自己的子目录**里而不是 `src/data/` 顶层：`content:sync` 的裁剪只豁免
 * "内容仓不拥有的顶层段"，而顶层文件的顶段是空串——与内容仓 `data/` 下的
 * `projects.ts` 同段，于是会被当成内容仓的文件裁掉（`anime-snapshots/` 同理）。
 *
 * 用 `import.meta.glob` 而不是 `node:fs`：清单不存在时 glob 只是不匹配，
 * 因此没跑过探测的项目（含 npm 包模式）自动走零负担路径——
 * 不读盘、不报错、不渲染任何徽章。
 *
 * `import.meta.glob` 是 Vite-only 的：纯 Node（单元测试运行器）下它不存在，
 * 所以守卫住——拿不到就是"没有清单"，而不是抛错（与 markdown-assets.ts 同法）。
 */
let inventoryModules: Record<string, RepoInventoryFile> = {};
try {
	inventoryModules = import.meta.glob<RepoInventoryFile>(
		"../data/repo-inventory/snapshot.json",
		{ eager: true, import: "default" },
	) as Record<string, RepoInventoryFile>;
} catch {
	inventoryModules = {};
}

/**
 * 读取构建期清单。缺文件或形状不合法时返回 null：宁可没有徽章，也不猜一个状态。
 * 字段级兜底是因为这份文件来自外部进程——它写坏了，页面该少一张卡，而不是崩。
 */
export function loadRepoInventory(): RepoInventoryFile | null {
	const entry = Object.values(inventoryModules)[0];
	if (!entry || typeof entry.generatedAt !== "string") return null;
	if (!Array.isArray(entry.entries)) return null;
	const entries = entry.entries
		.filter(
			(item) =>
				item &&
				typeof item.name === "string" &&
				(item.pages === "ready" ||
					item.pages === "absent" ||
					item.pages === "pending"),
		)
		.map((item) => ({
			...item,
			description: typeof item.description === "string" ? item.description : "",
			language: typeof item.language === "string" ? item.language : null,
			url: typeof item.url === "string" ? item.url : "",
		}));
	return { ...entry, entries };
}

/** 清单的数据时间，供页面显示「最近更新」；不可得时为 null。 */
export function resolveRepoInventoryTime(): string | null {
	return loadRepoInventory()?.generatedAt ?? null;
}

/**
 * 依据禁用列表过滤条目（纯函数）。
 */
export function filterByDisabledKeys<T>(
	items: readonly T[],
	disabledKeys?: readonly string[],
	getKey: (item: T) => string = (item) =>
		(
			item as unknown as {
				key?: string;
				id?: string;
				name?: string;
				title?: string;
			}
		).key ??
		(
			item as unknown as {
				key?: string;
				id?: string;
				name?: string;
				title?: string;
			}
		).id ??
		(
			item as unknown as {
				key?: string;
				id?: string;
				name?: string;
				title?: string;
			}
		).name ??
		(
			item as unknown as {
				key?: string;
				id?: string;
				name?: string;
				title?: string;
			}
		).title ??
		"",
): T[] {
	if (!disabledKeys || disabledKeys.length === 0) {
		return [...items];
	}
	const disabledSet = new Set(disabledKeys);
	return items.filter((item) => !disabledSet.has(getKey(item)));
}

/**
 * 从清单里推出账号 owner（第一个条目的 url 带真实 owner）。
 * 清单为空或 url 形状意外时返回 null。
 */
function ownerOfInventory(inventory: RepoInventoryFile | null): string | null {
	const first = inventory?.entries?.[0]?.url;
	if (!first) return null;
	try {
		return new URL(first).pathname.split("/").filter(Boolean)[0] ?? null;
	} catch {
		return null;
	}
}

/**
 * 判断一个仓库 URL 是否属于本账号。
 *
 * owner 不从代码里写死：清单里每个条目的 `url` 都带着真实 owner。
 * 清单为空时无从判断，按「不属于」处理——那种情况下调用方根本不走
 * 这条分支（无清单直接退回手写表）。
 */
function isOwnerRepo(
	repository: string | undefined,
	owner: string | null,
): boolean {
	if (!repository || !owner) return false;
	try {
		const url = new URL(repository);
		const first = url.pathname.split("/").filter(Boolean)[0] ?? "";
		return first.toLowerCase() === owner.toLowerCase();
	} catch {
		return false;
	}
}

/**
 * 解析项目页展示数据。
 */
export function resolveProjectsData(
	config: ProjectsConfig,
	customItems?: readonly ProjectItem[],
): ProjectItem[] {
	// 显式标注为主题侧的类型：内容仓的 data/projects.ts 自带一份同形声明，
	// 不收敛的话元素类型会是两者的 union，新增的可选字段就落不上去。
	const source: readonly ProjectItem[] =
		customItems ?? config.items ?? projectsData;
	const enabledItems = source.filter((item) => item.enable !== false);
	const filtered = filterByDisabledKeys(
		enabledItems,
		config.disabledKeys,
		(item) => item.key,
	);
	// 清单是**卡片来源**，不是徽章来源。机器事实（该账号有哪些公开仓、
	// 是否 private、是否 fork、是否在排除表里）由 repo-inventory 在构建期
	// 定好；这里只把人工文案覆盖贴到对应的仓库上。
	//
	// 后果明确：projects.ts 里写着的仓库如果清单里没有（私有、已删、在
	// repo-exclusions.txt 里），卡片就不出现——文案表不构成「上架白名单」。
	// 这也是排除私有仓的唯一正确位置：不在页面上判断，而是根本不进清单。
	const inventory = loadRepoInventory();

	// 文案覆盖表：仓名 → 人工撰写的字段。只有清单收录的仓库才会用到它。
	const copyByRepo = new Map<string, ProjectItem>();
	for (const item of filtered) {
		const name = repoNameFromRepository(item.repository);
		if (name) copyByRepo.set(name, item);
	}

	const cards: ProjectItem[] = (inventory?.entries ?? []).map((entry) => {
		const copy = copyByRepo.get(entry.name);
		// 有文案用文案，没有就用机器事实——两者都不编造。
		return {
			...(copy ?? {
				key: entry.name,
				title: entry.name,
				summary: entry.description ?? "",
				technologies: entry.language ? [entry.language] : [],
			}),
			key: copy?.key ?? entry.name,
			repository: copy?.repository ?? entry.url,
			// 分类与年份是机器事实，手写值不再参与。
			category: entry.category ?? copy?.category ?? "other",
			year: entry.pushedAt.slice(0, 4),
			cover: copy?.cover
				? copy.cover.startsWith("/")
					? url(copy.cover)
					: copy.cover
				: undefined,
			// 图标优先级：网站实际 favicon > 仓库自持图标 > 手写 iconify 兜底。
			// 前两者由 repo-inventory 内联成 data URI，页面零额外请求。
			...(entry.siteIcon
				? { icon: entry.siteIcon, isSiteIcon: true }
				: { icon: entry.icon || copy?.icon || undefined }),
			state: {
				pages: entry.pages,
				accelerated: entry.accelerated,
				pushedAt: entry.pushedAt,
			},
		};
	});

	// 不属于本账号的仓库（如上游主题 LyraVoid/Shirone）永远不会出现在清单里，
	// 它们的卡片只能来自手写表：保留这些条目，其余手写条目交给清单裁决。
	const owner = ownerOfInventory(inventory);
	const inventoryNames = new Set((inventory?.entries ?? []).map((e) => e.name));
	const external = filtered.filter((item) => {
		const name = repoNameFromRepository(item.repository);
		if (!name) return false; // 无 repository：页面自述内容，不进卡片
		if (inventoryNames.has(name)) return false; // 已在 cards 里
		return !isOwnerRepo(item.repository, owner);
	});

	// 没有清单时（本地未跑探测、npm 包模式）退回纯手写表。
	if (!inventory) return filtered;

	return [...cards, ...external];
}

/**
 * 解析技能页展示数据。
 */
export function resolveSkillsData(
	config: SkillsConfig,
	customItems?: readonly SkillItem[],
): SkillItem[] {
	const source = customItems ?? config.items ?? skillsData;
	const enabledItems = source.filter((item) => item.enable !== false);
	return filterByDisabledKeys(
		enabledItems,
		config.disabledNames ?? config.disabledKeys,
		(item) => item.name,
	);
}

/**
 * 将时间线日期字符串解析为可比较的数值时间戳。
 * 支持格式：
 * - 单一日期: "2026.08", "2024-11", "2024/11", "2024.11.05"
 * - 区间: "2025.03 – Present", "2020.09 – 2024.06", "2020.09 - 至今"
 * 若区间包含 Present / 至今，终点按无穷大处理；
 * 排序主要基于起始时间（若起始时间相同则比较结束时间）。
 * 无法识别的格式返回负无穷（desc排在末尾）。
 */
export function parseTimelineDateKey(dateStr: string): {
	start: number;
	end: number;
} {
	if (!dateStr || typeof dateStr !== "string") {
		return { start: Number.NEGATIVE_INFINITY, end: Number.NEGATIVE_INFINITY };
	}

	const parts = dateStr.split(/\s*(?:–|-|—|~|to)\s*/i);
	const startPart = parts[0]?.trim();
	const endPart = parts[1]?.trim();

	const parseSingleDate = (str: string | undefined, isEnd = false): number => {
		if (!str)
			return isEnd ? Number.NEGATIVE_INFINITY : Number.NEGATIVE_INFINITY;
		const normalized = str.toLowerCase();
		if (
			normalized === "present" ||
			normalized === "now" ||
			normalized === "current" ||
			str.includes("今")
		) {
			return Number.POSITIVE_INFINITY;
		}

		// 匹配形如 2026.08, 2026-08, 2026/08, 2026.08.12
		const match = str.match(/(\d{4})(?:[.\-/](\d{1,2}))?(?:[.\-/](\d{1,2}))?/);
		if (!match) return Number.NEGATIVE_INFINITY;

		const year = Number.parseInt(match[1], 10);
		const month = match[2] ? Number.parseInt(match[2], 10) - 1 : isEnd ? 11 : 0;
		const day = match[3] ? Number.parseInt(match[3], 10) : isEnd ? 28 : 1;

		const d = new Date(Date.UTC(year, month, day));
		return Number.isNaN(d.getTime()) ? Number.NEGATIVE_INFINITY : d.getTime();
	};

	const start = parseSingleDate(startPart, false);
	const end = endPart ? parseSingleDate(endPart, true) : start;

	return { start, end };
}

/**
 * 解析时间线页展示数据。
 */
export function resolveTimelineData(
	config: TimelineConfig,
	customItems?: readonly TimelineItem[],
): TimelineItem[] {
	const source = customItems ?? config.items ?? timelineData;
	const enabledItems = source.filter((item) => item.enable !== false);
	const filtered = filterByDisabledKeys(
		enabledItems,
		config.disabledTitles ?? config.disabledKeys,
		(item) => item.title,
	);

	const itemsWithIndex = filtered.map((item, index) => ({
		item,
		index,
		dateKey: parseTimelineDateKey(item.date),
	}));

	itemsWithIndex.sort((a, b) => {
		const order = config.order ?? "desc";
		let diff = 0;
		if (a.dateKey.start !== b.dateKey.start) {
			diff = a.dateKey.start - b.dateKey.start;
		} else if (a.dateKey.end !== b.dateKey.end) {
			diff = a.dateKey.end - b.dateKey.end;
		}

		if (diff !== 0) {
			return order === "asc" ? diff : -diff;
		}
		// 稳定排序：相同时保持原书写相对顺序
		return a.index - b.index;
	});

	return itemsWithIndex.map((x) => x.item);
}

/**
 * 解析设备页展示数据。
 */
export function resolveDevicesData(
	config: DevicesConfig,
	customItems?: readonly DeviceItem[],
): DeviceItem[] {
	const source = customItems ?? config.items ?? devicesData;
	const enabledItems = source.filter((item) => item.enable !== false);
	const filtered = filterByDisabledKeys(
		enabledItems,
		config.disabledIds ?? config.disabledKeys,
		(item) => item.id,
	);
	return filtered.map((item) => ({
		...item,
		image: item.image
			? item.image.startsWith("/")
				? url(item.image)
				: item.image
			: undefined,
	}));
}

export function resolveGamesData(
	config: GamesConfig,
	customItems?: readonly GameItem[],
): GameItem[] {
	const source = customItems ?? config.items ?? gamesData;
	const enabledItems = source.filter((item) => item.enable !== false);
	const filtered = filterByDisabledKeys(
		enabledItems,
		config.disabledIds ?? config.disabledKeys,
		(item) => item.id,
	);
	return filtered.map((item) => ({
		...item,
		cover: item.cover
			? item.cover.startsWith("/")
				? url(item.cover)
				: item.cover
			: undefined,
	}));
}
