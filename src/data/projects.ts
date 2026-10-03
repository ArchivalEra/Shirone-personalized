/**
 * 开源项目数据源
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

export const projectsData: ProjectItem[] = [
	{
		key: "shirone",
		title: "Shirone",
		summary:
			"基于 Material 3 Expressive 设计规范、Astro 7 与 Svelte 5 构建的现代化二次元博客主题，深度定制与协同维护。",
		category: "theme",
		phase: "building",
		technologies: ["Astro", "Svelte", "TypeScript", "Tailwind CSS"],
		icon: "material-symbols:palette-outline-rounded",
		featured: true,
		repository: "https://github.com/LyraVoid/Shirone",
		website: "https://shirone.mysqil.com",
		year: "2026",
	},
	{
		key: "isui-ren-heart",
		title: "isui.ren heart",
		summary: "个人核心服务与后端引擎，高性能驱动 isui.ren 站点集群。😭📔🖋",
		category: "app",
		phase: "building",
		technologies: ["Rust", "Tokio", "Actix / Axum", "Linux"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/isui.ren-heart@main/docs/icon.svg",
		featured: true,
		repository: "https://github.com/ArchivalEra/isui.ren-heart",
		year: "2026",
	},
	{
		key: "isui-ren-bahnhof",
		title: "Bahnhof",
		summary: "isui.ren 站点的中央调度与导航短链接分发中枢。",
		category: "app",
		phase: "shipped",
		technologies: ["TypeScript", "Edge Functions", "Web API"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/isui.ren-Bahnhof@main/docs/icon.svg",
		featured: true,
		repository: "https://github.com/ArchivalEra/isui.ren-Bahnhof",
		website: "https://isui.ren/Bahnhof/",
		year: "2026",
	},
	{
		key: "s26-1-202609",
		title: "S26-1 课程知识库",
		summary:
			"2026 春季学期理工科课程知识库与高精度公式渲染阅读站，内置 Material 3 Expressive 质感排版与动态色盘。",
		category: "app",
		phase: "shipped",
		technologies: ["Node.js", "KaTeX", "Marked", "Material M3E"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/S26-1_202609@main/docs/icon.svg",
		featured: true,
		repository: "https://github.com/ArchivalEra/S26-1_202609",
		website: "https://isui.ren/repo/S26-1_202609/",
		year: "2026",
	},
	{
		key: "my-shirone-plugins",
		title: "My-Shirone-Plugins",
		summary:
			"Shirone 博客主题生态模块化插件与扩展组件库（含异构设备遥测、pretext瀑布流、动态SVG与仓库国内镜像）。",
		category: "tool",
		phase: "shipped",
		technologies: ["TypeScript", "Astro", "Svelte 5", "EdgeOne"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/My-Shirone-Plugins@main/docs/icon.svg",
		featured: true,
		repository: "https://github.com/ArchivalEra/My-Shirone-Plugins",
		website: "https://isui.ren/repo/My-Shirone-Plugins/",
		year: "2026",
	},
	{
		key: "policy-gateway",
		title: "Policy-Gateway",
		summary: "基于 Rust 构建的高性能网络策略网关与流量控制组件。",
		category: "tool",
		phase: "exploring",
		technologies: ["Rust", "Networking", "Async I/O"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/Policy-Gateway@main/docs/icon.svg",
		featured: false,
		repository: "https://github.com/ArchivalEra/Policy-Gateway",
		year: "2026",
	},
	{
		key: "clouddrive-as-origin",
		title: "Clouddrive-as-Origin",
		summary:
			"把个人云盘当视频源站：有界 Range 调度、SigV4 现签与 CORS 实证，64GB 媒体文件实测可流。",
		category: "app",
		phase: "shipped",
		technologies: ["Cloudflare Workers", "SigV4", "Rust", "Web"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/Clouddrive-as-Origin@main/docs/icon.svg",
		featured: false,
		repository: "https://github.com/ArchivalEra/Clouddrive-as-Origin",
		year: "2026",
	},
	{
		key: "nearlink-e573h",
		title: "nearlink-E573H-USBDC",
		summary:
			"华为星闪（NearLink）E573H 模组底层驱动与 USB-DC 数据通信接口实现。",
		category: "tool",
		phase: "exploring",
		technologies: ["C", "NearLink", "Embedded", "USB Protocol"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/nearlink-E573H-USBDC@main/docs/icon.svg",
		featured: false,
		repository: "https://github.com/ArchivalEra/nearlink-E573H-USBDC",
		year: "2024",
	},
	{
		key: "hi3798mv300-debian",
		title: "Hi3798MV300 Debian Sid",
		summary:
			"海思 Hi3798M V300 电视盒子主控芯片移植 Debian Sid 滚动系统固件包。“我牛逼”。",
		category: "tool",
		phase: "shipped",
		technologies: ["Shell", "Debian Linux", "U-Boot", "Armbian"],
		icon: "material-symbols:terminal-rounded",
		featured: false,
		repository: "https://github.com/ArchivalEra/hi3798mv300-debian-sid",
		year: "2024",
	},
	{
		key: "newifi3-immortalwrt",
		title: "Newifi D2 ImmortalWrt Personal",
		summary: "新路由 3（Newifi D2）定制路由固件。“校园网是哪个b发明的”。",
		category: "tool",
		phase: "shipped",
		technologies: ["Shell", "OpenWrt / ImmortalWrt", "MIPS"],
		icon: "https://cdn.jsdelivr.net/gh/ArchivalEra/newifi3-immortalwrt-personal@main/docs/icon.svg",
		featured: false,
		repository: "https://github.com/ArchivalEra/newifi3-immortalwrt-personal",
		year: "2024",
	},
];

export function getProjectsList(): ProjectItem[] {
	return projectsData;
}
