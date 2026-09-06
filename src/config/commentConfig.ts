import type {
	CommentConfig,
	GiscusConfig,
	TwikooConfig,
} from "@/types/commentConfig";
import { withUserConfig } from "../utils/config-overlay.ts";

/**
 * 评论系统配置单一真源。
 *
 * 遵循「零额外负担」原则：默认全局关闭（enable: false），
 * 在未开启时不产生任何外部网络请求、零额外 DOM 占位与零包体积膨胀。
 */
export const commentConfig: CommentConfig = withUserConfig("comment", {
	/** 全局评论总开关：false 时完全不加载评论脚本与 DOM */
	enable: false,
	/** 评论提供商类型："none" | "twikoo" | "giscus" */
	provider: "none",
	/** 是否开启视口懒加载：滚动进入视口才动态加载评论组件 */
	lazy: true,
	/** Twikoo 专有配置 */
	twikoo: {
		/** Twikoo 环境 ID（如 "https://your-twikoo.vercel.app" 或腾讯云环境 ID） */
		envId: "",
		/** Twikoo 前端 JS 脚本 CDN 地址 */
		scriptUrl: "https://cdn.jsdelivr.net/npm/twikoo@1.7.19/dist/twikoo.min.js",
		/** 评论语言："auto"（跟随站点）| "zh-CN" | "zh-TW" | "en" | "ja" 等 */
		lang: "auto",
		/** 评论输入框占位提示文本 */
		placeholder: "Share your thoughts...",
	},
	/** Giscus 专有配置 */
	giscus: {
		repo: "",
		repoId: "",
		category: "",
		categoryId: "",
		mapping: "pathname",
		strict: false,
		reactionsEnabled: true,
		emitMetadata: false,
		inputPosition: "top",
		theme: "light",
		darkTheme: "transparent_dark",
		lang: "zh-CN",
		loading: "eager",
	},
});

export type ResolvedCommentOptions =
	| {
			provider: "twikoo";
			lazy: boolean;
			twikoo: TwikooConfig;
	  }
	| {
			provider: "giscus";
			lazy: boolean;
			giscus: GiscusConfig;
	  }
	| null;

/**
 * 解析并校验评论配置。未启用、提供商为 none 或关键参数缺失时返回 null。
 */
export function resolveCommentOptions(
	config: CommentConfig,
): ResolvedCommentOptions {
	if (!config.enable || config.provider === "none") {
		return null;
	}
	if (config.provider === "twikoo") {
		const envId = config.twikoo?.envId?.trim();
		const scriptUrl = config.twikoo?.scriptUrl?.trim();
		if (!envId || !scriptUrl) {
			return null;
		}
		return {
			provider: "twikoo",
			lazy: config.lazy,
			twikoo: {
				...config.twikoo,
				envId,
				scriptUrl,
			},
		};
	}
	if (config.provider === "giscus") {
		const giscus = config.giscus;
		if (
			!giscus?.repo ||
			!giscus?.repoId ||
			!giscus?.category ||
			!giscus?.categoryId
		) {
			return null;
		}
		return {
			provider: "giscus",
			lazy: config.lazy,
			giscus: {
				...giscus,
				mapping: giscus.mapping ?? "pathname",
				strict: giscus.strict ?? false,
				reactionsEnabled: giscus.reactionsEnabled ?? true,
				emitMetadata: giscus.emitMetadata ?? false,
				inputPosition: giscus.inputPosition ?? "top",
				theme: giscus.theme ?? "light",
				darkTheme: giscus.darkTheme ?? "transparent_dark",
				lang: giscus.lang ?? "zh-CN",
				loading: giscus.loading ?? "eager",
			},
		};
	}
	return null;
}
