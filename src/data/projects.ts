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


/**
 * 例外图标的兜底：极少数条目无法把图标放进自己仓库——
 *  - `shirone` 属于上游 LyraVoid 的组织，本站无写权；
 *  - `hi3798mv300-debian` 仓库已归档只读，提交被拒。
 * 其余仓库一律由 repo-inventory 在构建期自动读取仓库内的图标（见插件 README），
 * 本映射不再需要登记任何普通条目。图标为同族单色线稿（24×24 描边），与
 * 自动采集的仓库自持图标视觉一致。
 */
const glyph = (paths: string): string =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
	)}`;

const EXCEPTION_ICONS: Record<string, string> = {
	// 调色板：二次元博客主题
	shirone: glyph(
		'<path d="M12 3.5C7 3.5 3.2 7.2 3.2 12S7 20.5 12 20.5c1.5 0 2.2-1 2.2-2 0-.6-.2-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.9-1.8h1.5A3.7 3.7 0 0 0 20.8 10c-.3-3.6-4.2-6.5-8.8-6.5Z"/><circle cx="7.8" cy="10" r="1.1"/><circle cx="11" cy="7.3" r="1.1"/><circle cx="15" cy="8.5" r="1.1"/>',
	),
	// 电视盒子主控芯片
	"hi3798mv300-debian": glyph(
		'<rect x="6" y="6" width="12" height="12" rx="2.2"/><path d="M9.5 3.5v2.5M14.5 3.5v2.5M9.5 18v2.5M14.5 18v2.5M3.5 9.5h2.5M3.5 14.5h2.5M18 9.5h2.5M18 14.5h2.5"/>',
	),
};

export const projectsData: ProjectItem[] = [
	{
		key: "shirone",
		title: "Shirone",
		summary:
			"基于 Material 3 Expressive 设计规范、Astro 7 与 Svelte 5 构建的现代化二次元博客主题，深度定制与协同维护。",
		category: "theme",
		phase: "building",
		technologies: ["Astro", "Svelte", "TypeScript", "Tailwind CSS"],
		icon: EXCEPTION_ICONS.shirone,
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
		icon: EXCEPTION_ICONS["hi3798mv300-debian"],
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
		featured: false,
		repository: "https://github.com/ArchivalEra/newifi3-immortalwrt-personal",
		year: "2024",
	},
];

export function getProjectsList(): ProjectItem[] {
	return projectsData;
}
