/**
 * 站点罗盘导航数据源（示例模板）
 * 用于 /compass/ 页面展示
 */

export interface CompassEntry {
	label: string;
	href: string;
	note?: string;
	icon?: string;
	image?: string;
}

export interface CompassShelf {
	key: string;
	name: string;
	icon?: string;
	blurb?: string;
	entries: CompassEntry[];
}

export const compassData: CompassShelf[] = [
	{
		key: "shirone-ecosystem",
		name: "Shirone 生态",
		icon: "material-symbols:palette-outline-rounded",
		blurb: "上游主题与配套插件仓库",
		entries: [
			{
				label: "LyraVoid / Shirone",
				href: "https://github.com/LyraVoid/Shirone",
				note: "上游 Material 3 Expressive 博客主题源码",
				icon: "fa7-brands:github",
			},
			{
				label: "Shirone-personalized",
				href: "https://github.com/ArchivalEra/Shirone-personalized",
				note: "基于 shirones 包模式的个性化前端风格分支",
				icon: "fa7-brands:github",
			},
			{
				label: "My-Shirone-Plugins",
				href: "https://github.com/ArchivalEra/My-Shirone-Plugins",
				note: "官方脚本插件与扩展集成生态",
				icon: "material-symbols:extension-outline-rounded",
			},
		],
	},
	{
		key: "dev-tools",
		name: "前端参考文档",
		icon: "material-symbols:code-rounded",
		blurb: "框架与样式设计常用手册",
		entries: [
			{
				label: "Astro 文档",
				href: "https://docs.astro.build/",
				note: "内容集合、静态构建与集成 API",
				icon: "simple-icons:astro",
			},
			{
				label: "Svelte 文档",
				href: "https://svelte.dev/docs",
				note: "Svelte 5 Runes 与组件编写指南",
				icon: "simple-icons:svelte",
			},
			{
				label: "MDN Web Docs",
				href: "https://developer.mozilla.org/",
				note: "Web 标准与 CSS / DOM 参考手册",
				icon: "material-symbols:menu-book-rounded",
			},
			{
				label: "Material Design 3",
				href: "https://m3.material.io/",
				note: "Material 3 Expressive 色彩、形状与排版规范",
				icon: "material-symbols:palette-outline-rounded",
			},
		],
	},
];
