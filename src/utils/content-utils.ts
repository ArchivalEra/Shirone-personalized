import { getImage } from "astro:assets";
import { type CollectionEntry, getCollection } from "astro:content";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { resolveImageAsset } from "@utils/asset-utils";
import {
	comparePublicationEntries,
	getPublishedInstant,
	validatePublicationMetadata,
} from "@utils/content-date";
import { siteMarkdownProcessor } from "@utils/markdown-processor";
import { initPostIdMap } from "@utils/permalink-utils";
import {
	findUnknownSeriesSlugs,
	normaliseSeriesSlug,
	resolveSeriesPostCategory,
	type SeriesEntity,
} from "@utils/series-utils";
import { getCategoryUrl, getPostUrl, url } from "@utils/url-utils";
import { profileConfig } from "@/config";
import type { FeedItem, MomentAuthor } from "@/types/feed";

/**
 * 加载系列实体目录（Astro 内容层会缓存集合加载，多次调用成本可忽略）。
 * 放在 content-utils 而不是 series-utils，是为了让 series-utils 保持纯函数、
 * 可在 node --test 下直接导入。
 */
export async function getSeriesCatalog(): Promise<Map<string, SeriesEntity>> {
	const entries = await getCollection("series");
	const catalog = new Map<string, SeriesEntity>();
	for (const entry of entries) {
		catalog.set(entry.id, entry);
	}
	return catalog;
}

/** 已警告过的未知系列 slug：同一笔误在整次构建只提示一次 */
const warnedUnknownSeries = new Set<string>();

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts(): Promise<CollectionEntry<"posts">[]> {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	for (const post of allBlogPosts) validatePublicationMetadata(post);
	const sorted = allBlogPosts.sort(comparePublicationEntries);

	// 系列默认分类（回退链）统一在这里落地：显示与聚合共用同一份「有效 category」。
	// 这里对集合条目 data 的写入是有意为之且幂等的（写入的即解析结果本身，
	// 二次解析不变），因此 permalink 的 %category%、PostMeta 与聚合计数保持一致。
	const seriesCatalog = await getSeriesCatalog();
	for (const post of sorted) {
		const seriesSlug = normaliseSeriesSlug(post.data.series);
		const seriesData = seriesSlug
			? seriesCatalog.get(seriesSlug)?.data
			: undefined;
		post.data.category = resolveSeriesPostCategory(
			post.data.category,
			seriesData,
		);
	}

	// 引用未知系列的笔误：宽容忽略，但给出一次性构建期警告（dev/build 日志可见）
	for (const ref of findUnknownSeriesSlugs(
		sorted.map((post) => ({ slug: post.id, series: post.data.series })),
		seriesCatalog,
	)) {
		if (!warnedUnknownSeries.has(ref.slug)) {
			warnedUnknownSeries.add(ref.slug);
			console.warn(
				`[series] post "${ref.postSlug}" references unknown series "${ref.slug}" — series card and default-category fallback are skipped`,
			);
		}
	}

	initPostIdMap(sorted);
	return sorted;
}

export async function getSortedPosts(): Promise<CollectionEntry<"posts">[]> {
	const sorted = await getRawSortedPosts();

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].id;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
		sorted[i].data.nextUrl = getPostUrl(sorted[i - 1]);
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].id;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
		sorted[i].data.prevUrl = getPostUrl(sorted[i + 1]);
	}

	return sorted;
}

export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
	url?: string;
};

export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// delete post.body, attach pre-calculated URL
	const sortedPostsList: PostForList[] = sortedFullPosts.map((post) => ({
		slug: post.id,
		data: post.data,
		url: getPostUrl(post),
	}));

	return sortedPostsList;
}

export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};

export async function getCategoryList(): Promise<Category[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
	const seriesCatalog = await getSeriesCatalog();
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach(
		(post: { data: { category: string | null; series?: string } }) => {
			// 与 getRawSortedPosts 同一回退链（显式 category → 系列默认分类 → 未分类）
			const seriesSlug = normaliseSeriesSlug(post.data.series);
			const seriesData = seriesSlug
				? seriesCatalog.get(seriesSlug)?.data
				: undefined;
			const effectiveCategory = resolveSeriesPostCategory(
				post.data.category,
				seriesData,
			);
			if (!effectiveCategory) {
				const ucKey = i18n(I18nKey.uncategorized);
				count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
				return;
			}

			const categoryName = effectiveCategory.trim();

			count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
		},
	);

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c),
		});
	}
	return ret;
}

// // Moments (动态)：构建期渲染为序列化条目，供页面以 props 传给 Svelte 岛
export type MomentImage = {
	src: string;
	alt: string;
	/** Responsive list thumbnail; the original src remains the viewer/lightbox source. */
	thumbnailSrc?: string;
	thumbnailSrcset?: string;
};

export type MomentItem = {
	id: string;
	/** ISO 字符串（Date 无法跨岛序列化） */
	published: string;
	/** 正文 HTML（站点统一 markdown 插件链渲染） */
	html: string;
	pinned: boolean;
	location: string;
	category?: string;
	/** 心情 Iconify 图标名 */
	mood: string;
	tags: string[];
	images: MomentImage[];
};

/** 渲染器按需创建并缓存（插件加载较重，全构建期只跑一次） */
let momentsRendererPromise: ReturnType<
	typeof siteMarkdownProcessor.createRenderer
> | null = null;

const MOMENT_THUMBNAIL_WIDTHS = [192, 384, 640] as const;

function withMomentThumbnails(image: MomentImage): MomentImage {
	const resolvedSrc = image.src.startsWith("/") ? url(image.src) : image.src;
	const match = image.src.match(/^\/images\/moments\/(.+)\.([^./]+)$/i);
	if (!match) {
		return {
			...image,
			src: resolvedSrc,
			thumbnailSrc: image.thumbnailSrc
				? image.thumbnailSrc.startsWith("/")
					? url(image.thumbnailSrc)
					: image.thumbnailSrc
				: resolvedSrc,
		};
	}
	const [, relativePath] = match;
	const candidates = MOMENT_THUMBNAIL_WIDTHS.map((width) => ({
		width,
		src: url(`/assets/moments/thumbnails/${relativePath}-${width}.webp`),
	}));
	return {
		...image,
		src: resolvedSrc,
		thumbnailSrc: candidates.find(({ width }) => width === 384)?.src,
		thumbnailSrcset: candidates
			.map(({ src, width }) => `${src} ${width}w`)
			.join(", "),
	};
}

export async function getSortedMoments(): Promise<MomentItem[]> {
	const entries = await getCollection("moments", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const sorted = entries.sort(comparePublicationEntries);

	momentsRendererPromise ??= siteMarkdownProcessor.createRenderer({});
	const renderer = await momentsRendererPromise;

	return Promise.all(
		sorted.map(async (entry) => {
			const { code } = await renderer.render(entry.body ?? "", {
				frontmatter: entry.data as unknown as Record<string, unknown>,
			});
			return {
				id: entry.id,
				published: new Date(entry.data.published).toISOString(),
				html: code,
				pinned: entry.data.pinned,
				location: entry.data.location,
				category: entry.data.category || "",
				mood: entry.data.mood,
				tags: entry.data.tags,
				images: entry.data.images.map(withMomentThumbnails),
			} satisfies MomentItem;
		}),
	);
}

let cachedAuthorPromise: Promise<MomentAuthor> | null = null;

export async function getMomentAuthor(): Promise<MomentAuthor> {
	if (cachedAuthorPromise) return cachedAuthorPromise;

	cachedAuthorPromise = (async () => {
		const avatarAsset = await resolveImageAsset(profileConfig.avatar ?? "");
		let avatar =
			typeof avatarAsset === "string" ? avatarAsset : avatarAsset.src;
		let avatarSrcset: string | undefined;
		let avatarWidth: number | undefined;
		let avatarHeight: number | undefined;
		if (typeof avatarAsset !== "string") {
			const candidates = await Promise.all(
				[64, 96].map(async (width) => ({
					width,
					image: await getImage({
						src: avatarAsset,
						width,
						format: "webp",
						quality: 72,
					}),
				})),
			);
			avatar = candidates[0].image.src;
			avatarSrcset = candidates
				.map(({ image, width }) => `${image.src} ${width}w`)
				.join(", ");
			avatarWidth = avatarAsset.width;
			avatarHeight = avatarAsset.height;
		}

		return {
			name: profileConfig.name,
			avatar,
			avatarSrcset,
			avatarWidth,
			avatarHeight,
			url: url("/about/"),
		};
	})();

	return cachedAuthorPromise;
}

export async function getMixedFeed(): Promise<FeedItem[]> {
	const [posts, moments] = await Promise.all([
		getSortedPosts(),
		getSortedMoments(),
	]);

	const postItems: FeedItem[] = posts.map((post) => ({
		type: "post",
		id: post.id,
		pinned: !!post.data.pinned,
		published: getPublishedInstant(post.data),
		data: post,
	}));

	const momentItems: FeedItem[] = moments.map((moment) => ({
		type: "moment",
		id: moment.id,
		pinned: !!moment.pinned,
		published: new Date(moment.published),
		data: moment,
	}));

	const feed: FeedItem[] = [...postItems, ...momentItems];

	feed.sort((a, b) => {
		if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
		const timeDiff = b.published.getTime() - a.published.getTime();
		if (timeDiff !== 0) return timeDiff;
		return a.id.localeCompare(b.id);
	});

	return feed;
}
