/**
 * 站点罗盘导航数据源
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
		key: "station-hub",
		name: "站台与调度中枢",
		icon: "material-symbols:alt-route-rounded",
		blurb: "isui.ren 站点集群核心交互与站台调度",
		entries: [
			{
				label: "Bahnhof 中央站台",
				href: "/Bahnhof/",
				note: "全站中央调度与翻牌车次时刻大屏",
				icon: "material-symbols:train-outline-rounded",
			},
			{
				label: "MangoMesa 项目展台",
				href: "/MangoMesa/projects/",
				note: "开源软件服务与国内镜像直达",
				icon: "material-symbols:terminal-rounded",
			},
			{
				label: "国内仓库镜像矩阵",
				href: "/repo/My-Shirone-Plugins/",
				note: "EdgeOne 国内毫秒级直连仓库镜像",
				icon: "material-symbols:speed-rounded",
			},
			{
				label: "S26-1 课程知识库",
				href: "/repo/S26-1_202609/",
				note: "理工科课程知识库与高精度公式阅读站",
				icon: "material-symbols:menu-book-outline-rounded",
			},
		],
	},
	{
		key: "my-repos",
		name: "我的仓库",
		icon: "fa7-brands:github",
		blurb: "GitHub 上的开源项目",
		entries: [
			{
				label: "S26-1_202609",
				href: "/repo/S26-1_202609/",
				note: "学期课程知识库（国内镜像直连）",
				icon: "material-symbols:menu-book-outline-rounded",
			},
			{
				label: "My-Shirone-Plugins",
				href: "/repo/My-Shirone-Plugins/",
				note: "Shirone 插件生态（国内镜像直连）",
				icon: "material-symbols:extension-outline-rounded",
			},
			{
				label: "isui.ren-heart",
				href: "https://github.com/ArchivalEra/isui.ren-heart",
				note: "站点核心后端，Rust + Tokio",
				icon: "material-symbols:favorite-rounded",
			},
			{
				label: "Shirone (personalized)",
				href: "https://github.com/ArchivalEra/Shirone",
				note: "本站主题 fork，持续深度定制",
				icon: "material-symbols:palette-outline-rounded",
			},
			{
				label: "isui.ren-Bahnhof",
				href: "/Bahnhof/",
				note: "站点调度与导航短链中枢",
				icon: "material-symbols:train-outline-rounded",
			},
			{
				label: "Onedrive-as-Origin",
				href: "https://github.com/ArchivalEra/Onedrive-as-Origin",
				note: "OneDrive 反代源站中间件，Rust",
				icon: "material-symbols:cloud-sync-outline-rounded",
			},
			{
				label: "Clouddrive-as-Origin",
				href: "https://github.com/ArchivalEra/Clouddrive-as-Origin",
				note: "通用云盘反代源站，Rust",
				icon: "material-symbols:cloud-outline-rounded",
			},
			{
				label: "Policy-Gateway",
				href: "https://github.com/ArchivalEra/Policy-Gateway",
				note: "高性能网络策略网关，Rust",
				icon: "material-symbols:shield-outline-rounded",
			},
			{
				label: "hi3798mv300-debian-sid",
				href: "https://github.com/ArchivalEra/hi3798mv300-debian-sid",
				note: "海思 V300 盒子跑 Debian Sid",
				icon: "material-symbols:terminal-rounded",
			},
			{
				label: "hi3798mv310-debian",
				href: "https://github.com/ArchivalEra/hi3798mv310-debian",
				note: "海思 V310 盒子移植 Debian",
				icon: "material-symbols:terminal-rounded",
			},
			{
				label: "H10e-11ac",
				href: "https://github.com/ArchivalEra/H10e-11ac",
				note: "H10e 无线驱动折腾记录",
				icon: "material-symbols:wifi-rounded",
			},
			{
				label: "nearlink-E573H-USBDC",
				href: "https://github.com/ArchivalEra/nearlink-E573H-USBDC",
				note: "华为星闪 E573H 底层驱动与 USB-DC",
				icon: "material-symbols:memory-rounded",
			},
			{
				label: "newifi3-immortalwrt-personal",
				href: "https://github.com/ArchivalEra/newifi3-immortalwrt-personal",
				note: "新路由 3 定制固件，干碎校园网",
				icon: "material-symbols:router-outline-rounded",
			},
			{
				label: "cloudflare-related",
				href: "https://github.com/ArchivalEra/cloudflare-related",
				note: "Cloudflare Workers / Pages 杂项",
				icon: "material-symbols:cloud-outline-rounded",
			},
			{
				label: "clearmail",
				href: "https://github.com/ArchivalEra/clearmail",
				note: "邮件相关工具",
				icon: "material-symbols:mail-outline-rounded",
			},
			{
				label: "isui.ren-Blog",
				href: "https://github.com/ArchivalEra/isui.ren-Blog",
				note: "本站内容仓库",
				icon: "material-symbols:article-outline-rounded",
			},
			{
				label: "isui.ren-Blog-discussion",
				href: "https://github.com/ArchivalEra/isui.ren-Blog-discussion",
				note: "评论 / Discussion 宿主仓库",
				icon: "material-symbols:chat-bubble-outline-rounded",
			},
			{
				label: "ArchivalEra @ GitHub",
				href: "https://github.com/ArchivalEra",
				note: "GitHub 主页，所有仓库一览",
				icon: "fa7-brands:github",
			},
		],
	},
	{
		key: "embedded-community",
		name: "嵌入式 / 硬件社区",
		icon: "material-symbols:developer-board-rounded",
		blurb: "折腾盒子、路由、芯片的大本营",
		entries: [
			{
				label: "恩山无线论坛",
				href: "https://www.right.com.cn/forum/",
				note: "路由固件 / OpenWrt 中文社区首站",
				icon: "material-symbols:router-outline-rounded",
			},
			{
				label: "Histb 海思盒子",
				href: "https://www.histb.com/",
				note: "海思 Hi3798 系盒子刷机与移植",
				icon: "material-symbols:tv-rounded",
			},
			{
				label: "OpenHarmony @ Gitee",
				href: "https://gitee.com/openharmony",
				note: "OpenHarmony 官方 Gitee 源码镜像",
				icon: "simple-icons:gitee",
			},
			{
				label: "HarmonyOS 开发者",
				href: "https://developer.huawei.com/consumer/cn/",
				note: "华为开发者中心，星闪 / HarmonyOS 文档",
				icon: "material-symbols:developer-mode-rounded",
			},
			{
				label: "Armbian",
				href: "https://www.armbian.com/",
				note: "ARM 板卡 Linux 发行版构建框架",
				icon: "material-symbols:memory-alt-outline-rounded",
			},
			{
				label: "ImmortalWrt",
				href: "https://immortalwrt.org/",
				note: "国内增强版 OpenWrt 发行版",
				icon: "material-symbols:router-outline-rounded",
			},
		],
	},
	{
		key: "dev-tools",
		name: "开发工具 / 文档",
		icon: "material-symbols:code-rounded",
		blurb: "日常编码查阅",
		entries: [
			{
				label: "Rust 标准库文档",
				href: "https://doc.rust-lang.org/std/",
				note: "Rust std 在线文档",
				icon: "simple-icons:rust",
			},
			{
				label: "crates.io",
				href: "https://crates.io/",
				note: "Rust 包注册中心",
				icon: "simple-icons:rust",
			},
			{
				label: "docs.rs",
				href: "https://docs.rs/",
				note: "Rust crate 文档聚合",
				icon: "material-symbols:menu-book-rounded",
			},
			{
				label: "Linux man-pages",
				href: "https://man7.org/linux/man-pages/",
				note: "Linux 系统调用与命令手册",
				icon: "material-symbols:terminal-rounded",
			},
			{
				label: "Astro 文档",
				href: "https://docs.astro.build/",
				note: "本站构建框架官方文档",
				icon: "simple-icons:astro",
			},
			{
				label: "MDN Web Docs",
				href: "https://developer.mozilla.org/",
				note: "现代前端技术权威参考",
				icon: "material-symbols:menu-book-rounded",
			},
		],
	},
	{
		key: "entertainment",
		name: "娱乐",
		icon: "material-symbols:movie-outline-rounded",
		blurb: "下班了",
		entries: [
			{
				label: "哔哩哔哩",
				href: "https://www.bilibili.com/",
				note: "追番 / 视频",
				icon: "simple-icons:bilibili",
			},
			{
				label: "网易云音乐",
				href: "https://music.163.com/",
				note: "听歌",
				icon: "simple-icons:neteasecloudmusic",
			},
		],
	},
];
