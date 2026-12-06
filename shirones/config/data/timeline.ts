/**
 * 大事记时间线数据源（示例模板）
 * 用于 /timeline/ 页面展示
 */

export interface TimelineLink {
	label: string;
	url: string;
	icon?: string;
}

export interface TimelineItem {
	enable?: boolean;
	title: string;
	date: string;
	category?: string;
	subtitle?: string;
	location?: string;
	description?: string;
	highlights?: string[];
	tags?: string[];
	links?: TimelineLink[];
	icon?: string;
	featured?: boolean;
}

export const timelineData: TimelineItem[] = [
	{
		title: "重构为 shirones 包模式前端定制仓",
		date: "2026.12",
		category: "milestone",
		subtitle: "主题核心解耦 · 插件生态独立",
		description:
			"将源码分叉迁移至 shirones npm 包模式，定制样式、路由页面与第三方插件彻底分层，跟进上游更新不再冲突。",
		highlights: [
			"核心主题代码通过 shirones npm 包随版本升级",
			"自定义能力沉淀至 shirones/pages 与 shirones/scripts",
			"配合 My-Shirone-Plugins 工作区插件完成可插拔装配",
		],
		tags: ["Shirone", "Astro", "Svelte", "Package Mode"],
		links: [
			{
				label: "上游 Shirone",
				url: "https://github.com/LyraVoid/Shirone",
				icon: "fa7-brands:github",
			},
			{
				label: "My-Shirone-Plugins",
				url: "https://github.com/ArchivalEra/My-Shirone-Plugins",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:palette-outline-rounded",
		featured: true,
	},
	{
		title: "Material 3 Expressive 前端风格探索起点",
		date: "2026.09",
		category: "project",
		subtitle: "从 Shirone 起步的正统前端工程实践",
		description:
			"以 Shirone 为起点系统接触 Astro、Svelte 5、TypeScript、Playwright 端到端回归测试与 Material 3 设计令牌体系。",
		tags: ["M3E", "TypeScript", "Playwright"],
		icon: "material-symbols:flag-rounded",
		featured: false,
	},
];
