/**
 * 用户配置覆盖层（由 `pnpm content:sync` 生成，请勿手工编辑）。
 *
 * 内容来自内容仓的以下文件，改配置请改那边：
 * - config/site.yaml
 * - config/permalink.yaml
 * - config/profile.yaml
 * - config/license.yaml
 * - config/expressive-code.yaml
 * - config/announcement.yaml
 * - config/post-list.yaml
 * - config/article.yaml
 * - config/comment.yaml
 * - config/context-menu.yaml
 * - config/fab.yaml
 * - config/sidebar.yaml
 * - config/footer.yaml
 * - config/image-bloom.yaml
 * - config/skills.yaml
 * - config/projects.yaml
 * - config/timeline.yaml
 * - config/devices.yaml
 * - config/games.yaml
 * - config/music.yaml
 * - config/anime.yaml
 * - config/font.yaml
 * - config/llms.yaml
 * - config/umami.yaml
 * - config/nav-bar.yaml
 *
 * 每个领域的类型标注让 `tsc` 直接校验用户配置：拼错的键、越界的枚举、填错的类型
 * 都会在这里报错，错误信息里的行号可以对回上面的 YAML 文件。
 */

import type { AnimeConfig } from "shirones/types/animeConfig.ts";
import type { AnnouncementConfig } from "shirones/types/announcementConfig.ts";
import type { ArticleConfig } from "shirones/types/articleConfig.ts";
import type { CommentConfig } from "shirones/types/commentConfig.ts";
import type { ExpressiveCodeConfig, LicenseConfig, ProfileConfig, SiteConfig } from "shirones/types/config.ts";
import type { ContextMenuConfig } from "shirones/types/contextMenuConfig.ts";
import type { DevicesConfig } from "shirones/types/devicesConfig.ts";
import type { FabConfig } from "shirones/types/fabConfig.ts";
import type { FontConfig } from "shirones/types/fontConfig.ts";
import type { FooterConfig } from "shirones/types/footerConfig.ts";
import type { GamesConfig } from "shirones/types/gamesConfig.ts";
import type { ImageBloomConfig } from "shirones/types/imageBloomConfig.ts";
import type { LlmsConfig } from "shirones/types/llmsConfig.ts";
import type { MusicConfig } from "shirones/types/musicConfig.ts";
import type { NavBarConfigOverride } from "shirones/types/navBarConfig.ts";
import type { PermalinkConfig } from "shirones/types/permalinkConfig.ts";
import type { PostListConfig } from "shirones/types/postListConfig.ts";
import type { ProjectsConfig } from "shirones/types/projectsConfig.ts";
import type { SidebarConfig } from "shirones/types/sidebarConfig.ts";
import type { SkillsConfig } from "shirones/types/skillsConfig.ts";
import type { TimelineConfig } from "shirones/types/timelineConfig.ts";
import type { UmamiConfig } from "shirones/types/umamiConfig.ts";

/**
 * 用户只需要写想改的键，因此每个领域都按「深度可选」校验。
 *
 * 数组保持原类型不放宽：清单类配置（侧栏 widget、社交链接）的覆盖语义是整体替换，
 * 半个元素没有意义，而且保留完整类型才能让判别联合的 `type` 字段继续生效。
 */
type DeepPartial<T> = T extends readonly unknown[]
	? T
	: T extends object
		? { [K in keyof T]?: DeepPartial<T[K]> }
		: T;

// config/site.yaml
const site: DeepPartial<SiteConfig> = {
	site: "https://isui.ren/",
	base: "/MangoMesa/",
	title: "isui.ren",
	subtitle: "Mango Mesa",
	lang: "zh_CN",
	timeZone: "Asia/Shanghai",
	topAppBar: {
		contentAlign: "center",
	},
	displaySettings: {
		colorStyle: true,
		colorSpec: true,
		wallpaperMode: true,
		layoutMode: true,
		reduceMotion: true,
		texture: true,
	},
	banner: {
		src: {
			desktop: [
				"../shirones/assets/images/banner/desktop/1.png",
			],
			mobile: [
				"../shirones/assets/images/banner/mobile/1.png",
			],
		},
		homeText: {
			enable: true,
			title: "isui.ren",
			subtitle: "Mango Mesa",
			typewriter: {
				enable: false,
				speed: 100,
				deleteSpeed: 50,
				pauseTime: 2000,
				loop: false,
			},
		},
	},
	themeColor: {
		hue: 85,
		fixed: true,
		style: "vibrant",
	},
	texture: {
		defaultPreset: "none",
	},
};

// config/permalink.yaml
const permalink: DeepPartial<PermalinkConfig> = {
	enable: false,
	format: "%postname%",
};

// config/profile.yaml
const profile: DeepPartial<ProfileConfig> = {
	avatar: "../shirones/assets/images/avatar.jpg",
	name: "ArchivalEra",
	bio: "<----AUTO:INTRODUCTION---->",
	links: [
		{
			name: "GitHub",
			icon: "fa7-brands:github",
			url: "https://github.com/ArchivalEra",
		},
		{
			name: "Bilibili",
			icon: "fa7-brands:bilibili",
			url: "https://space.bilibili.com/248600523",
		},
		{
			name: "Email",
			icon: "material-symbols:mail-outline-rounded",
			url: "mailto:i@isui.ren",
		},
		{
			name: "Telegram",
			icon: "fa7-brands:telegram",
			url: "https://t.me/archivalera",
		},
	],
};

// config/license.yaml
const license: DeepPartial<LicenseConfig> = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

// config/expressive-code.yaml
const expressiveCode: DeepPartial<ExpressiveCodeConfig> = {
	theme: "github-dark",
	lightTheme: "github-light",
	darkTheme: "github-dark",
};

// config/announcement.yaml
const announcement: DeepPartial<AnnouncementConfig> = {
	title: "",
	content: "The only way to do great work is to love what you do.",
	closable: true,
	link: {
		enable: true,
		text: "GitHub",
		url: "https://github.com",
		external: true,
	},
};

// config/post-list.yaml
const postList: DeepPartial<PostListConfig & { mixedFeed?: boolean }> = {
	pageSize: 8,
	mixedFeed: true,
	layout: {
		mode: "list",
		cover: "right",
		cardWidth: "regular",
	},
};

// config/article.yaml
const article: DeepPartial<ArticleConfig> = {
	lastUpdated: {
		enable: true,
		minimumAgeDays: 90,
	},
	discovery: {
		enable: true,
		related: {
			enable: true,
			count: 3,
		},
		random: {
			enable: true,
			count: 2,
		},
	},
	share: {
		enable: true,
		includeCover: true,
	},
};

// config/comment.yaml
const comment: DeepPartial<CommentConfig> = {
	enable: true,
	provider: "giscus",
	lazy: false,
	giscus: {
		repo: "ArchivalEra/isui.ren-Blog-discussion",
		repoId: "R_kgDOUOGRWw",
		category: "Announcements",
		categoryId: "DIC_kwDOUOGRW84DE22u",
		mapping: "pathname",
		strict: false,
		reactionsEnabled: true,
		emitMetadata: false,
		inputPosition: "top",
		theme: {
			light: "light",
			dark: "transparent_dark",
		},
		lang: "zh-CN",
	},
};

// config/context-menu.yaml
const contextMenu: DeepPartial<ContextMenuConfig> = {
	enable: true,
	actions: [
		"copySelection",
		"backToTop",
		"sharePageLink",
	],
};

// config/fab.yaml
const fab: DeepPartial<FabConfig> = {
	enable: true,
	align: "end",
	size: "regular",
	offset: {
		bottom: "var(--m3e-space-8)",
		right: "var(--m3e-space-6)",
	},
	items: [
		{
			type: "top",
			enable: true,
			devices: [
				"mobile",
				"tablet",
				"desktop",
			],
		},
		{
			type: "toc",
			enable: true,
			devices: [
				"mobile",
				"tablet",
			],
			pages: [
				"post",
			],
			depth: 3,
			closeOnSelect: true,
		},
		{
			type: "comment",
			enable: true,
			devices: [
				"mobile",
				"tablet",
			],
			pages: [
				"post",
			],
		},
		{
			type: "home",
			enable: true,
			devices: [
				"mobile",
				"tablet",
			],
			onlySubPages: true,
		},
	],
};

// config/sidebar.yaml
const sidebar: DeepPartial<SidebarConfig> = {
	enable: true,
	arrangement: "dual",
	side: "left",
	components: [
		{
			type: "profile",
			enable: true,
			slot: "top",
		},
		{
			type: "music",
			enable: true,
			slot: "top",
		},
		{
			type: "announcement",
			enable: false,
			slot: "top",
			pages: [
				"home",
			],
		},
		{
			type: "categories",
			enable: true,
			slot: "sticky",
			collapseAfter: 5,
		},
		{
			type: "tags",
			enable: true,
			slot: "sticky",
			collapseAfter: 6,
		},
		{
			type: "stats",
			enable: true,
			slot: "top",
			column: "secondary",
			pages: [
				"home",
				"archive",
				"categories",
				"tags",
			],
		},
		{
			type: "calendar",
			enable: true,
			slot: "top",
			column: "secondary",
		},
		{
			type: "toc",
			enable: true,
			slot: "sticky",
			column: "secondary",
			pages: [
				"post",
			],
		},
	],
};

// config/footer.yaml
const footer: DeepPartial<FooterConfig> = {
	enable: false,
};

// config/image-bloom.yaml
const imageBloom: DeepPartial<ImageBloomConfig> = {
	enable: true,
	blurRadius: 20,
	opacity: 0.7,
	transitionDuration: 300,
};

// config/skills.yaml
const skills: DeepPartial<SkillsConfig> = {
	enable: true,
	categories: [
		{
			key: "software",
			label: "软件开发",
			icon: "material-symbols:terminal-rounded",
		},
		{
			key: "hardware",
			label: "工程与硬件",
			icon: "material-symbols:precision-manufacturing-rounded",
		},
		{
			key: "automation",
			label: "自动化与数据流转",
			icon: "material-symbols:cloud-sync-rounded",
		},
	],
};

// config/projects.yaml
const projects: DeepPartial<ProjectsConfig> = {
	enable: true,
	categories: [
		{
			key: "theme",
			label: "主题",
			icon: "material-symbols:palette-outline-rounded",
		},
		{
			key: "app",
			label: "应用",
			icon: "material-symbols:apps-rounded",
		},
		{
			key: "tool",
			label: "工具",
			icon: "material-symbols:build-outline-rounded",
		},
		{
			key: "discovered",
			label: "自动收录",
			icon: "material-symbols:travel-explore-rounded",
		},
	],
};

// config/timeline.yaml
const timeline: DeepPartial<TimelineConfig> = {
	enable: true,
	categories: [
		{
			key: "milestone",
			label: "里程碑",
			icon: "material-symbols:flag-rounded",
		},
		{
			key: "project",
			label: "项目",
			icon: "material-symbols:code-rounded",
		},
		{
			key: "career",
			label: "经历",
			icon: "material-symbols:work-rounded",
		},
		{
			key: "life",
			label: "生活",
			icon: "material-symbols:favorite-rounded",
		},
	],
	order: "desc",
};

// config/devices.yaml
const devices: DeepPartial<DevicesConfig> = {
	enable: true,
	categories: [
		{
			key: "desk",
			label: "桌面工作站",
			icon: "material-symbols:desktop-windows-outline-rounded",
			description: "生产力与开发主力工作台",
		},
		{
			key: "mobile",
			label: "移动便携",
			icon: "material-symbols:phone-iphone",
			description: "随身电子设备与便携数码",
		},
		{
			key: "audio",
			label: "影音音频",
			icon: "material-symbols:headphones-rounded",
			description: "耳机、音响与音频器材",
		},
		{
			key: "peripheral",
			label: "外设配件",
			icon: "material-symbols:keyboard-outline-rounded",
			description: "键盘、鼠标与桌面配件",
		},
	],
};

// config/games.yaml
const games: DeepPartial<GamesConfig> = {
	enable: true,
};

// config/music.yaml
const music: DeepPartial<MusicConfig> = {
	enable: true,
	provider: "mixed",
	defaultVolume: 0.7,
	defaultMode: "sequence",
	meting: {
		server: "netease",
		type: "playlist",
		id: "1983391647",
	},
};

// config/anime.yaml
const anime: DeepPartial<AnimeConfig> = {
	enable: true,
	source: {
		kind: "snapshot",
		provider: "bilibili",
		file: "bilibili.json",
		fetchOnDev: true,
	},
	fallback: {
		kind: "local",
	},
	providers: {
		bangumi: {
			enable: false,
			userId: "",
			request: {
				pageSize: 30,
				maxItems: 300,
				minDelayMs: 300,
			},
		},
		bilibili: {
			enable: true,
			vmid: "248600523",
			sessdataEnv: "BILI_SESSDATA",
			cover: {
				mode: "local",
				useWebp: true,
			},
			request: {
				pageSize: 30,
				maxItems: 300,
				minDelayMs: 300,
			},
		},
	},
	snapshot: {
		directory: "shirones/config/data/anime-snapshots",
		staleAfterDays: 30,
		keepLastValid: true,
	},
};

// config/font.yaml
const font: DeepPartial<FontConfig> = {
	mode: "custom",
	fontFamilies: [
		{
			id: "outfit-body",
			family: "Outfit",
			role: "body",
			source: "fontsource",
			variants: [
				{
					file: "@fontsource/outfit/400.css",
					weight: 400,
					style: "normal",
				},
				{
					file: "@fontsource/outfit/500.css",
					weight: 500,
					style: "normal",
				},
				{
					file: "@fontsource/outfit/700.css",
					weight: 700,
					style: "normal",
				},
			],
			fallback: [
				"ui-sans-serif",
				"system-ui",
				"sans-serif",
			],
			display: "swap",
			preload: false,
		},
		{
			id: "yozai-cjk",
			family: "Yozai Medium",
			role: "cjk",
			source: "local",
			variants: [
				{
					file: "src/assets/fonts/Yozai-Medium.ttf",
					weight: 500,
					style: "normal",
				},
			],
			fallback: [
				"system-ui",
				"sans-serif",
			],
			display: "swap",
			preload: false,
		},
		{
			id: "jetbrains-mono",
			family: "JetBrains Mono",
			role: "mono",
			source: "fontsource",
			variants: [
				{
					file: "@fontsource/jetbrains-mono/400.css",
					weight: 400,
					style: "normal",
				},
				{
					file: "@fontsource/jetbrains-mono/400-italic.css",
					weight: 400,
					style: "italic",
				},
			],
			fallback: [
				"ui-monospace",
				"monospace",
			],
			display: "swap",
			preload: false,
		},
	],
};

// config/llms.yaml
const llms: DeepPartial<LlmsConfig> = {
	enable: true,
	generateFull: true,
};

// config/umami.yaml
const umami: DeepPartial<UmamiConfig> = {
	enable: true,
	shareUrl: "https://cloud.umami.is/analytics/eu/share/BywgdGzJ6ra6T7Pb",
	websiteId: "d631deee-65eb-49f6-877b-d8cbd5be6573",
	scriptUrl: "https://cloud.umami.is/script.js",
};

// config/nav-bar.yaml
const navBar: NavBarConfigOverride = {
	links: [
		{
			preset: "Home",
		},
		{
			preset: "Archive",
		},
		{
			preset: "Moments",
		},
		{
			preset: "Albums",
		},
		{
			name: "Bahnhof",
			icon: "material-symbols:train-outline-rounded",
			url: "https://isui.ren/Bahnhof/",
			external: true,
		},
		{
			preset: "Compass",
		},
		{
			name: "更多",
			icon: "material-symbols:apps-rounded",
			children: [
				{
					preset: "Anime",
				},
				{
					preset: "Timeline",
				},
				{
					preset: "Projects",
				},
				{
					preset: "Devices",
				},
				{
					preset: "Skills",
				},
				{
					preset: "About",
				},
			],
		},
	],
};

/** 领域名 -> 该领域的用户覆盖值（仅包含用户显式声明的键）。 */
export const userConfigOverrides: Readonly<Record<string, unknown>> = {
	site,
	permalink,
	profile,
	license,
	expressiveCode,
	announcement,
	postList,
	article,
	comment,
	contextMenu,
	fab,
	sidebar,
	footer,
	imageBloom,
	skills,
	projects,
	timeline,
	devices,
	games,
	music,
	anime,
	font,
	llms,
	umami,
	navBar,
};

/** 本次生成消费了内容仓中的哪些文件，用于溯源与错误提示。 */
export const userConfigSources: readonly string[] = [
	"config/site.yaml",
	"config/permalink.yaml",
	"config/profile.yaml",
	"config/license.yaml",
	"config/expressive-code.yaml",
	"config/announcement.yaml",
	"config/post-list.yaml",
	"config/article.yaml",
	"config/comment.yaml",
	"config/context-menu.yaml",
	"config/fab.yaml",
	"config/sidebar.yaml",
	"config/footer.yaml",
	"config/image-bloom.yaml",
	"config/skills.yaml",
	"config/projects.yaml",
	"config/timeline.yaml",
	"config/devices.yaml",
	"config/games.yaml",
	"config/music.yaml",
	"config/anime.yaml",
	"config/font.yaml",
	"config/llms.yaml",
	"config/umami.yaml",
	"config/nav-bar.yaml",
];
