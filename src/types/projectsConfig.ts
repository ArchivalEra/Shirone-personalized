import type { PageMeta } from "./pageMeta.ts";

/** 项目阶段：强调当前交付状态，不映射为百分比进度。 */
export type ProjectPhase = "shipped" | "building" | "exploring";

/** 项目页筛选分类。 */
export interface ProjectCategory {
	/** 稳定标识，供项目引用与筛选。 */
	key: string;
	/** 用户可编辑的分类名称。 */
	label: string;
	/** Iconify 图标名。 */
	icon?: string;
}

/** 仓库镜像状态：镜像已就绪 / 未开启 Pages / 已开启但未构建成功。 */
export type ProjectPagesState = "ready" | "absent" | "pending";

/**
 * 构建期清单注入的机器状态。
 * 与编辑性字段（summary / technologies / phase）分家：这些事实由
 * `@shirone-plugins/repo-inventory` 的 CLI 读出，人工不维护。
 */
export interface ProjectMirrorState {
	pages: ProjectPagesState;
	/** 由本集群镜像树直供，而非反代 GitHub Pages。 */
	accelerated: boolean;
	/** 最近一次推送时间（ISO）。 */
	pushedAt: string;
}

/** 构建期清单文件（CLI 产出、构建期 join 用、不进 Git）。 */
export interface RepoInventoryFile {
	generatedAt: string;
	acceleratedDirs: string[];
	entries: {
		name: string;
		pages: ProjectPagesState;
		accelerated: boolean;
		pushedAt: string;
		status: string | null;
		/** GitHub 简介，逐字照搬，可能为空。 */
		description: string;
		/** GitHub 报告的主语言，可能为 null。 */
		language: string | null;
		/** 规范 GitHub 地址，免得消费者还要知道 owner。 */
		url: string;
		/**
		 * 仓库自持图标（data URI，空串=该仓无图标）。由 repo-inventory 在构建期
		 * 从仓库内约定路径读取并内联——项目页因此不必为每个条目手写图标。
		 */
		icon: string;
		/**
		 * 站点图标（data URI，空串=无站点或站点未声明图标）。构建期探测该仓
		 * 发布站点的 `<link rel="icon">` 并内联；存在时优先于 `icon` 展示。
		 */
		siteIcon?: string;
		/** 机器推断的分类桶（theme/site/tool/app/other），无编辑判断。 */
		category?: string;
	}[];
}

/** 单个项目条目。 */
export interface ProjectItem {
	/** 可选独立开关；关闭后不参与渲染与计数（优先使用 config.disabledKeys）。 */
	enable?: boolean;
	/** 稳定标识，用作列表 key 与测试选择器。 */
	key: string;
	title: string;
	summary: string;
	category: ProjectCategory["key"];
	/**
	 * 交付阶段。策展条目手写；自动收录的仓库没有这一项——GitHub 上没有与它
	 * 对应的字段，所以宁可不渲染那枚胶囊，也不编一个。
	 */
	phase?: ProjectPhase;
	technologies: string[];
	/** 无封面时使用的 Iconify 图标。 */
	icon?: string;
	/** 可选项目封面，建议使用本地 WebP/AVIF。 */
	cover?: string;
	/** 封面承载额外信息时提供；纯装饰封面留空。 */
	coverAlt?: string;
	/** 代表项目标记，供页面做重点项目识别。 */
	featured?: boolean;
	website?: string;
	repository?: string;
	/** 自由格式的年份或时间范围，如 2024–2026。 */
	year?: string;
	/**
	 * 构建期注入的镜像状态（可选）。
	 * 清单不可得时缺省——此时卡片不渲染任何徽章，零 DOM 零请求。
	 */
	state?: ProjectMirrorState;
	/**
	 * icon 是网站实际 favicon（彩色品牌图）时为 true。
	 * 卡片据此用 <img> 原色渲染而不是 CSS mask 染成单色——
	 * 站点品牌色不该被主题色吞掉。缺省（仓库线稿/iconify）照旧单色。
	 */
	isSiteIcon?: boolean;
}

/** 项目页配置（行为层）。 */
export interface ProjectsConfig extends PageMeta {
	/** 页面总开关；关闭后隐藏导航入口并将 /projects/ 重定向到 404。 */
	enable: boolean;
	/** 分类列表（决定 Chips 显示顺序）。 */
	categories: ProjectCategory[];
	/** 可选被禁用的项目 key 列表。 */
	disabledKeys?: string[];
	/** 可选自定义数据（向后兼容；默认读取 src/data/projects.ts）。 */
	items?: ProjectItem[];
}
