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
 * 项目图标：单色线稿（24×24，描边继承 currentColor）以 data URI 内联。
 *
 * 为什么内联而不是引 jsdelivr/@main URL：`@main` 是可变引用、被 CDN 与浏览器
 * 长缓存（改图标后线上仍旧图），跨域再做 CSS mask 也不稳。图标源在各仓库的
 * `docs/icon.svg`（GitHub 上可见，仓库自述用），此处烘焙一份内联——运行时零请求、
 * 无跨域、无缓存漂移。主题用 CSS mask 把字形着色为卡片主色，与 iconify 字形同族。
 */
const glyph = (paths: string): string =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
	)}`;

const ICONS: Record<string, string> = {
	"isui-ren-heart": glyph(
		'<path d="M12 20.5C12 20.5 4 15.4 4 10.2 4 7.6 6 5.5 8.6 5.5c1.5 0 2.8.7 3.4 1.8.6-1.1 1.9-1.8 3.4-1.8C18 5.5 20 7.6 20 10.2c0 5.2-8 10.3-8 10.3Z"/>',
	),
	"isui-ren-bahnhof": glyph(
		'<rect x="5" y="3.5" width="14" height="12.5" rx="3.2"/><path d="M5 9.5h14"/><path d="M9.2 12.8h.01M14.8 12.8h.01"/><path d="M8.5 16l-2 4.5M15.5 16l2 4.5M9.5 20.5h5"/>',
	),
	"s26-1-202609": glyph(
		'<path d="M12 7c-1.4-1.2-3.4-1.9-5.6-1.9-.7 0-1.4.06-2 .19V18.3c.6-.12 1.3-.19 2-.19 2.2 0 4.2.7 5.6 1.9 1.4-1.2 3.4-1.9 5.6-1.9.7 0 1.4.07 2 .19V5.29c-.6-.13-1.3-.19-2-.19-2.2 0-4.2.7-5.6 1.9Z"/><path d="M12 7v13"/>',
	),
	"my-shirone-plugins": glyph(
		'<path d="M9.5 3v5.5M14.5 3v5.5"/><path d="M6.5 8.5h11v3.2a5.5 5.5 0 0 1-11 0Z"/><path d="M12 15.7v4.8"/>',
	),
	"policy-gateway": glyph(
		'<path d="M12 3.2l6.5 2.6V11c0 4-2.6 7-6.5 8.7C8.1 18 5.5 15 5.5 11V5.8Z"/><path d="M9.4 11.7l1.9 1.9 3.4-3.7"/>',
	),
	"clouddrive-as-origin": glyph(
		'<path d="M7.6 18.5a4 4 0 0 1-.6-7.94A5.6 5.6 0 0 1 17.8 9.9a3.85 3.85 0 0 1-.9 8.6Z"/>',
	),
	"nearlink-e573h": glyph(
		'<path d="M12 18.2h.01"/><path d="M8.6 14.6a4.9 4.9 0 0 1 6.8 0"/><path d="M5.6 11.4a9.2 9.2 0 0 1 12.8 0"/><path d="M2.9 8.4a13.4 13.4 0 0 1 18.2 0"/>',
	),
	"newifi3-immortalwrt": glyph(
		'<rect x="3.5" y="13.5" width="17" height="7" rx="2.6"/><path d="M7.4 17h.01M10.6 17h.01"/><path d="M12 13.5V9.8M8.6 9.8 12 6.6l3.4 3.2"/>',
	),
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
		icon: ICONS["isui-ren-heart"],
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
		icon: ICONS["isui-ren-bahnhof"],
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
		icon: ICONS["s26-1-202609"],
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
		icon: ICONS["my-shirone-plugins"],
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
		icon: ICONS["policy-gateway"],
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
		icon: ICONS["clouddrive-as-origin"],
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
		icon: ICONS["nearlink-e573h"],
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
		icon: ICONS["newifi3-immortalwrt"],
		featured: false,
		repository: "https://github.com/ArchivalEra/newifi3-immortalwrt-personal",
		year: "2024",
	},
];

export function getProjectsList(): ProjectItem[] {
	return projectsData;
}
