/**
 * 项目展示页数据源（示例模板）
 * 用于 /projects/ 页面展示
 */

export type ProjectPhase = "shipped" | "building" | "exploring";

export interface ProjectItem {
	enable?: boolean;
	key: string;
	title: string;
	summary: string;
	category: string;
	phase: ProjectPhase;
	technologies: string[];
	icon?: string;
	cover?: string;
	coverAlt?: string;
	featured?: boolean;
	website?: string;
	repository?: string;
	year?: string;
}

const glyph = (paths: string): string =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
	)}`;

const SHIRONE_ICON = glyph(
	'<path d="M12 3.5C7 3.5 3.2 7.2 3.2 12S7 20.5 12 20.5c1.5 0 2.2-1 2.2-2 0-.6-.2-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.9-1.8h1.5A3.7 3.7 0 0 0 20.8 10c-.3-3.6-4.2-6.5-8.8-6.5Z"/><circle cx="7.8" cy="10" r="1.1"/><circle cx="11" cy="7.3" r="1.1"/><circle cx="15" cy="8.5" r="1.1"/>',
);

export const projectsData: ProjectItem[] = [
	{
		key: "shirone",
		title: "Shirone",
		summary:
			"基于 Material 3 Expressive 设计规范、Astro 7 与 Svelte 5 构建的现代化博客主题（上游核心包）。",
		category: "theme",
		phase: "shipped",
		technologies: ["Astro", "Svelte 5", "TypeScript", "M3E"],
		icon: SHIRONE_ICON,
		featured: true,
		repository: "https://github.com/LyraVoid/Shirone",
		website: "https://shirone.mysqil.com",
		year: "2026",
	},
	{
		key: "shirone-personalized",
		title: "Shirone-personalized",
		summary:
			"基于 shirones npm 包模式的个性化前端风格分支，包含路由替换、局部组件覆盖与 M3E 配色实验。",
		category: "theme",
		phase: "building",
		technologies: ["shirones", "Astro", "Svelte 5", "Stylus"],
		icon: SHIRONE_ICON,
		featured: true,
		repository: "https://github.com/ArchivalEra/Shirone-personalized",
		year: "2026",
	},
	{
		key: "my-shirone-plugins",
		title: "My-Shirone-Plugins",
		summary:
			"配套的模块化插件仓库，包含 mixed-feed、dynamic-svg、strip-first-h1、repo-inventory、steam-recent、mellow-player 等扩展。",
		category: "tool",
		phase: "shipped",
		technologies: ["TypeScript", "Astro", "Svelte 5", "Rehype/Remark"],
		featured: true,
		repository: "https://github.com/ArchivalEra/My-Shirone-Plugins",
		year: "2026",
	},
];

export function getProjectsList(): ProjectItem[] {
	return projectsData;
}
