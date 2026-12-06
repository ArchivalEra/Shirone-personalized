/**
 * 个性化配置覆盖层（基于 `shirones` 包默认配置深度合并）。
 *
 * 这里保留本分支的 M3E 视觉与布局定制（固定主题色 hue=85 vibrant、居中顶栏、
 * 混合信息流首页、双栏侧边栏等），同时保持纯模板化示例数据，不含个人隐私或私域端点。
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

type DeepPartial<T> = T extends readonly unknown[]
	? T
	: T extends object
		? { [K in keyof T]?: DeepPartial<T[K]> }
		: T;

const site: DeepPartial<SiteConfig> = {
	site: "https://shirone.mysqil.com/",
	base: "/",
	title: "Shirone Personalized",
	subtitle: "Material 3 Expressive Frontend Branch",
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
			desktop: ["assets/images/banner/desktop/1.webp"],
			mobile: ["assets/images/banner/mobile/1.webp"],
		},
		homeText: {
			enable: true,
			title: "Shirone Personalized",
			subtitle: "Material 3 Expressive · Package Mode · Plugin Showcase",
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

const permalink: DeepPartial<PermalinkConfig> = {
	enable: false,
	format: "%postname%",
};

const profile: DeepPartial<ProfileConfig> = {
	avatar: "assets/images/demo-avatar.webp",
	name: "Shirone Personalized",
	bio: "Material 3 Expressive · Package Mode · Plugin Showcase",
	links: [
		{
			name: "Shirone-personalized",
			icon: "fa7-brands:github",
			url: "https://github.com/ArchivalEra/Shirone-personalized",
		},
		{
			name: "My-Shirone-Plugins",
			icon: "material-symbols:extension-outline-rounded",
			url: "https://github.com/ArchivalEra/My-Shirone-Plugins",
		},
		{
			name: "Upstream Shirone",
			icon: "material-symbols:palette-outline-rounded",
			url: "https://github.com/LyraVoid/Shirone",
		},
	],
};

const license: DeepPartial<LicenseConfig> = {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
};

const expressiveCode: DeepPartial<ExpressiveCodeConfig> = {
	theme: "github-dark",
	lightTheme: "github-light",
	darkTheme: "github-dark",
};

const announcement: DeepPartial<AnnouncementConfig> = {
	title: "",
	content: "Built on shirones npm package mode with modular plugins.",
	closable: true,
	link: {
		enable: true,
		text: "GitHub",
		url: "https://github.com/ArchivalEra/Shirone-personalized",
		external: true,
	},
};

const postList: DeepPartial<PostListConfig & { mixedFeed?: boolean }> = {
	pageSize: 8,
	mixedFeed: true,
	layout: {
		mode: "list",
		cover: "right",
		cardWidth: "regular",
	},
};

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

const comment: DeepPartial<CommentConfig> = {
	enable: false,
	provider: "none",
};

const contextMenu: DeepPartial<ContextMenuConfig> = {
	enable: true,
	actions: ["copySelection", "backToTop", "sharePageLink"],
};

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
			devices: ["mobile", "tablet", "desktop"],
		},
		{
			type: "toc",
			enable: true,
			devices: ["mobile", "tablet"],
			pages: ["post"],
			depth: 3,
			closeOnSelect: true,
		},
		{
			type: "comment",
			enable: false,
			devices: ["mobile", "tablet"],
			pages: ["post"],
		},
		{
			type: "home",
			enable: true,
			devices: ["mobile", "tablet"],
			onlySubPages: true,
		},
	],
};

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
			enable: false,
			slot: "top",
		},
		{
			type: "announcement",
			enable: false,
			slot: "top",
			pages: ["home"],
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
			pages: ["home", "archive", "categories", "tags"],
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
			pages: ["post"],
		},
	],
};

const footer: DeepPartial<FooterConfig> = {
	enable: false,
};

const imageBloom: DeepPartial<ImageBloomConfig> = {
	enable: true,
	blurRadius: 20,
	opacity: 0.7,
	transitionDuration: 300,
};

const skills: DeepPartial<SkillsConfig> = {
	enable: true,
	categories: [
		{
			key: "software",
			label: "软件工程",
			icon: "material-symbols:terminal-rounded",
		},
		{
			key: "design",
			label: "设计系统",
			icon: "material-symbols:palette-outline-rounded",
		},
	],
};

const projects: DeepPartial<ProjectsConfig> = {
	enable: true,
	categories: [
		{
			key: "theme",
			label: "主题",
			icon: "material-symbols:palette-outline-rounded",
		},
		{
			key: "tool",
			label: "插件与工具",
			icon: "material-symbols:build-outline-rounded",
		},
	],
};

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
	],
	order: "desc",
};

const devices: DeepPartial<DevicesConfig> = {
	enable: true,
	categories: [
		{
			key: "desk",
			label: "桌面工作站",
			icon: "material-symbols:desktop-windows-outline-rounded",
			description: "主力开发环境示例",
		},
		{
			key: "mobile",
			label: "移动便携",
			icon: "material-symbols:phone-iphone",
			description: "移动调试与预览设备示例",
		},
	],
};

const games: DeepPartial<GamesConfig> = {
	enable: true,
};

const music: DeepPartial<MusicConfig> = {
	enable: false,
	provider: "local",
	defaultVolume: 0.7,
	defaultMode: "sequence",
};

const anime: DeepPartial<AnimeConfig> = {
	enable: true,
	source: {
		kind: "local",
	},
	fallback: {
		kind: "local",
	},
};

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
			fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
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
			fallback: ["system-ui", "sans-serif"],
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
			fallback: ["ui-monospace", "monospace"],
			display: "swap",
			preload: false,
		},
	],
};

const llms: DeepPartial<LlmsConfig> = {
	enable: true,
	generateFull: true,
};

const umami: DeepPartial<UmamiConfig> = {
	enable: false,
	shareUrl: "",
	websiteId: "",
	scriptUrl: "",
};

const navBar: NavBarConfigOverride = {
	links: [
		{ preset: "Home" },
		{ preset: "Archive" },
		{ preset: "Moments" },
		{ preset: "Albums" },
		{ preset: "Compass" },
		{
			name: "更多",
			icon: "material-symbols:apps-rounded",
			children: [
				{ preset: "Anime" },
				{ preset: "Timeline" },
				{ preset: "Projects" },
				{ preset: "Devices" },
				{ preset: "Skills" },
				{ preset: "About" },
			],
		},
	],
};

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

export const userConfigSources: readonly string[] = [];
