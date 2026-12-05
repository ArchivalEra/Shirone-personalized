/**
 * 大事记时间线数据源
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
		title: "深度参与 Shirone 主题开发",
		date: "2026.09",
		category: "milestone",
		subtitle: "现代化二次元博客主题定制与协同",
		description:
			"深度参与基于 Material 3 Expressive、Astro 7 与 Svelte 5 的现代化二次元博客主题开发，推进内容与主题解耦分离架构落地与全站个性化演进。",
		highlights: [
			"负责 isui.ren 定制化版本与内容分离双仓架构落地",
			"优化移动端排版与 Material 3 动态色彩体系",
			"深度参与主题特性迭代与上游代码协同",
		],
		tags: ["Astro", "Svelte", "TypeScript", "开源社区"],
		links: [
			{
				label: "主题源码",
				url: "https://github.com/LyraVoid/Shirone",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:palette-outline-rounded",
		featured: true,
	},
	{
		title: "isui.ren 站点架构与服务集群成型",
		date: "2026.08",
		category: "project",
		subtitle: "isui.ren-heart · Bahnhof · Onedrive-as-Origin",
		description:
			"密集落地多个核心基建工程：Rust 高性能核心服务引擎（isui.ren-heart）、全局短链与调度中枢（Bahnhof）、以及基于 OneDrive 的反代源站加速服务（Onedrive-as-Origin）。",
		highlights: [
			"Rust 异步运行时驱动高性能站点集群",
			"边缘网络全局路由分发与统一短链管理",
			"OneDrive API 接入与存储源站反向代理落地",
		],
		tags: ["Rust", "TypeScript", "Cloudflare", "服务基建"],
		links: [
			{
				label: "Bahnhof 导航",
				url: "https://isui.ren/Bahnhof/",
				icon: "material-symbols:train-outline-rounded",
			},
			{
				label: "isui.ren-heart",
				url: "https://github.com/ArchivalEra/isui.ren-heart",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:dns-rounded",
		featured: true,
	},
	{
		title: "软路由与嵌入式 Linux 固件折腾记",
		date: "2026.08",
		category: "project",
		subtitle: "Newifi3 校园网认证 & 海思盒子刷入 Debian",
		description:
			"折腾宿舍与本地软硬件环境：针对特定校园网认证定制编译 Newifi D2 ImmortalWrt 固件，并成功将海思 Hi3798MV300 机顶盒主控移植跑上 Debian Sid 滚动发行版。",
		highlights: [
			"定制编译专属 ImmortalWrt 固件搞定网络环境",
			"U-Boot 救砖并成功跑起 Debian Linux Sid",
		],
		tags: ["OpenWrt", "Debian", "Shell", "嵌入式"],
		links: [
			{
				label: "hi3798mv300-debian-sid",
				url: "https://github.com/ArchivalEra/hi3798mv300-debian-sid",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:terminal-rounded",
		featured: false,
	},
	{
		title: "探索华为星闪（NearLink）硬件通信",
		date: "2026.08",
		category: "project",
		subtitle: "nearlink-E573H-USBDC",
		description:
			"研究华为海思星闪 E573H 模组底层通信机制，编写 USB-DC 接口与数据交互支持，探索低时延短距无线通信。",
		tags: ["C", "NearLink", "硬件通信", "USB"],
		links: [
			{
				label: "nearlink-E573H-USBDC",
				url: "https://github.com/ArchivalEra/nearlink-E573H-USBDC",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:memory-rounded",
		featured: false,
	},
	{
		title: "网络策略网关研发与边缘 AI 初探",
		date: "2026.07",
		category: "project",
		subtitle: "Policy-Gateway & Cloudflare Workers LLM",
		description:
			"启动 Rust 高性能网络策略网关 Policy-Gateway 的设计研发；同时在 Cloudflare Workers 边缘端尝试轻量 LLM 调用与 OneDrive 网页播放器原型构建。",
		tags: ["Rust", "Cloudflare Workers", "LLM", "网络安全"],
		links: [
			{
				label: "Policy-Gateway",
				url: "https://github.com/ArchivalEra/Policy-Gateway",
				icon: "fa7-brands:github",
			},
		],
		icon: "material-symbols:shield-outline-rounded",
		featured: false,
	},
	{
		title: "GitHub 旅程起点：第一个 Repo 诞生",
		date: "2026.05",
		category: "milestone",
		subtitle: "代码与开源探索之路的开端",
		description:
			"在 GitHub 创建了第一个个人代码仓库，正式开启了属于自己的开源与代码折腾之旅。从零起步，不断向全栈工程、系统底层与开源协同迈进。",
		highlights: ["迈出 GitHub 开源探索第一步", "建立个人专属的技术试验田"],
		tags: ["GitHub", "起点", "Hello World"],
		icon: "material-symbols:flag-rounded",
		featured: true,
	},
];
