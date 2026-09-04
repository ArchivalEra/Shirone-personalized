export type CommentProvider = "none" | "twikoo" | "giscus";

export interface TwikooConfig {
	/** Twikoo 环境 ID 或后端服务地址 URL */
	envId: string;
	/** Twikoo 客户端 JS 脚本 CDN 地址 */
	scriptUrl: string;
	/** 评论语言，"auto" 自动跟随站点语言，也可指定如 "zh-CN", "en" 等 */
	lang: "auto" | string;
	/** 评论输入框的灰色说明文字；留空时不显示 */
	placeholder?: string;
}

export interface GiscusConfig {
	/** 格式为 owner/repo 的 GitHub 仓库名 */
	repo: `${string}/${string}` | string;
	/** 仓库 GraphQL ID (例如 R_kgDOUOGRWw) */
	repoId: string;
	/** 目标 Discussion 分类名称 (例如 Announcements) */
	category: string;
	/** 目标 Discussion 分类 ID (例如 DIC_kwDOUOGRW84DE22u) */
	categoryId: string;
	/** 讨论映射模式，默认为 pathname */
	mapping?: "pathname" | "url" | "title" | "og:title" | "specific" | "number";
	/** 当 mapping 为 specific 时用于匹配讨论的搜索词 */
	term?: string;
	/** 是否严格匹配讨论，默认 false */
	strict?: boolean | "0" | "1";
	/** 是否启用表情反应，默认 true */
	reactionsEnabled?: boolean | "0" | "1";
	/** 是否向父级页面派发讨论元数据，默认 false */
	emitMetadata?: boolean | "0" | "1";
	/** 评论输入框位置，默认 top */
	inputPosition?: "top" | "bottom";
	/** 浅色模式主题，默认 light */
	theme?: string;
	/** 深色模式主题，默认 transparent_dark */
	darkTheme?: string;
	/** 语言代码，默认 zh-CN 或 auto 跟随站点 */
	lang?: "auto" | string;
	/** 加载方式，默认 eager */
	loading?: "lazy" | "eager";
}

export interface CommentConfig {
	/** 是否全局启用评论功能 */
	enable: boolean;
	/** 选用的评论提供商 */
	provider: CommentProvider;
	/** 是否开启视口懒加载（进入视口前不加载外部脚本） */
	lazy: boolean;
	/** Twikoo 专属配置 */
	twikoo: TwikooConfig;
	/** Giscus 专属配置 */
	giscus?: GiscusConfig;
}

/** 传递给具体 Provider 组件的归一化上下文 */
export interface CommentContext {
	/** 页面唯一稳定标识（如 post:my-first-post） */
	key: string;
	/** 评论挂钩的 canonical 路径（如 /posts/my-first-post/） */
	path: string;
	/** 文章标题 */
	title: string;
	/** 当前页面语言代码 */
	language: string;
}
