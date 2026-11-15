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
	ProjectMirrorState,
	ProjectsConfig,
	RepoInventoryFile,
} from "../types/projectsConfig.ts";
import type { SkillItem, SkillsConfig } from "../types/skillsConfig.ts";
import type { TimelineConfig, TimelineItem } from "../types/timelineConfig.ts";
import { repoNameFromRepository } from "./repo-utils.ts";
import { url } from "./url-utils.ts";

/**
 * 站点实际 favicon 查表（website URL → 图标 URL）。
 *
 * projects 页此前展示的是仓库自持图标（repo-inventory 读仓库约定路径），
 * 但有网站的条目更该展示**网站本身**的图标——S26 显示的是它自己的
 * favicon，而非仓库里那张线稿。只登记人工确认过 `<link rel="icon">`
 * 真实存在的站点（2026-11-15 逐一 probe）：
 *   · MangoMesa — Astro 声明的 avatar.webp（彩色品牌图）
 *   · Bahnhof / heart — 站点根 logo.svg（Bahnhof 与站点根共用）
 *   · S26 — 仓库 assets/favicon/favicon.png（S26 站点声明的）
 *   · Mijo — site/favicon.svg（isui.ren 站点根 logo，2026-11-15 补挂）
 *   · Octave — repo/Octave/favicon.svg
 * 没登记的站照旧走仓库自持图标或 iconify 兜底——缺网站图标不是错误，
 * 这里本来就是「有则优先」的增强，不是全量要求。
 */
const SITE_FAVICONS = new Map<string, string>([
	[
		"https://isui.ren/MangoMesa/",
		"/MangoMesa/_astro/avatar.Cgg1QZKp_Z1wYlaK.webp",
	],
	["https://isui.ren/Bahnhof/", "/logo.svg"],
	[
		"https://isui.ren/repo/S26-1_202609/",
		"/repo/S26-1_202609/assets/favicon/favicon.png",
	],
	["https://isui.ren/Mijo/", "/Mijo/favicon.svg"],
	["https://isui.ren/repo/Octave/", "/repo/Octave/favicon.svg"],
	["https://isui.ren/", "/logo.svg"],
	// heart 条目没有 website 字段，但它**就是** isui.ren 根——按 key 登记
	// 一条特例（策展条目按 website 查表、收录条目按仓名查表都命不中时，
	// 落到这张按 key 的兜底）。
	["key:isui-ren-heart", "/logo.svg"],
]);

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
	// 按 repository 名把构建期清单 join 进来：人写的内容与机器事实在此汇合，
	// 清单里没有的仓库保持 state 缺省（卡片因此不渲染徽章）。
	const inventory = loadRepoInventory();
	const byName = new Map(
		(inventory?.entries ?? []).map((entry) => [entry.name, entry]),
	);
	const curated = filtered.map((item) => {
		const name = repoNameFromRepository(item.repository);
		const found = name ? byName.get(name) : undefined;
		const derived: ProjectMirrorState | undefined = found
			? {
					pages: found.pages,
					accelerated: found.accelerated,
					pushedAt: found.pushedAt,
				}
			: undefined;
		return {
			...item,
			cover: item.cover
				? item.cover.startsWith("/")
					? url(item.cover)
					: item.cover
				: undefined,
			// 图标优先级：网站实际 favicon > 仓库自持图标 > 手写 icon/iconify 兜底。
			// 站点图标映射是显式查表（SITE_FAVICONS），只登记人工确认过
			// `<link rel=icon>` 真实可达的站点——不构建期抓取、不猜测。
			// 网站图标是彩色品牌图，带 isSiteIcon 令卡片用 <img> 原色渲染。
			// 无 website 的条目（如 heart）落到按 key 的特例键。
			...(SITE_FAVICONS.has(item.website ?? "") ||
			SITE_FAVICONS.has(`key:${item.key}`)
				? {
						icon:
							SITE_FAVICONS.get(item.website ?? "") ??
							SITE_FAVICONS.get(`key:${item.key}`),
						isSiteIcon: true,
					}
				: { icon: item.icon || found?.icon || undefined }),
			state: item.state ?? derived,
		};
	});

	// 自动收录：清单里有、但项目页没策展的仓库直接成卡，事实全部来自 GitHub——
	// 名字、简介、语言、地址、年份，一个编辑性字段都不编（`phase` 因此缺省，
	// 卡片也就不渲染那枚胶囊）。策展过的仓库不重复出现。
	const curatedNames = new Set(
		curated
			.map((item) => repoNameFromRepository(item.repository))
			.filter((name): name is string => Boolean(name)),
	);
	const generated: ProjectItem[] = (inventory?.entries ?? [])
		.filter((entry) => !curatedNames.has(entry.name))
		.map((entry) => ({
			key: entry.name,
			title: entry.name,
			summary: entry.description ?? "",
			category: "discovered",
			technologies: entry.language ? [entry.language] : [],
			repository: entry.url,
			year: entry.pushedAt.slice(0, 4),
			// 自动收录的条目没有手写 website 字段；站点图标按仓名查同一张表
			//（表键是 URL，收录条目的 site 一定挂在 isui.ren 自己名下）。
			...(SITE_FAVICONS.has(`https://isui.ren/${entry.name}/`)
				? {
						icon: SITE_FAVICONS.get(`https://isui.ren/${entry.name}/`),
						isSiteIcon: true,
					}
				: { icon: entry.icon || undefined }),
			state: {
				pages: entry.pages,
				accelerated: entry.accelerated,
				pushedAt: entry.pushedAt,
			},
		}));

	return [...curated, ...generated];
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
