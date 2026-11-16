<script lang="ts">
/** 项目页主体（有机体）：实时搜索 + 按分类筛选（带 LoadingIndicator 过渡） + 瀑布流瓷砖网格。 */
import Chips from "@components/atoms/action/Chips.svelte";
import Card from "@components/atoms/display/Card.svelte";
import LoadingIndicator from "@components/atoms/feedback/LoadingIndicator.svelte";
import TextField from "@components/atoms/input/TextField.svelte";
import PageHeader from "@components/molecules/PageHeader.svelte";
import ProjectCard from "@components/molecules/ProjectCard.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { packMasonry, setupMasonry } from "@utils/masonry";
import { repoNameFromRepository } from "@utils/repo-utils";
import { url } from "@utils/url-utils";
import { onMount } from "svelte";
import type {
	ProjectCategory,
	ProjectItem,
	RepoInventoryFile,
} from "@/types/projectsConfig";

let {
	categories = [] as ProjectCategory[],
	items = [] as ProjectItem[],
	title = i18n(I18nKey.projects),
	subtitle = i18n(I18nKey.projectsBanner),
	inventoryTime = null as string | null,
}: {
	categories?: ProjectCategory[];
	items?: ProjectItem[];
	title?: string;
	subtitle?: string;
	/** 构建期清单的数据时间；为空表示没有清单，状态行整块不渲染。 */
	inventoryTime?: string | null;
} = $props();

let query = $state("");
let selectedCategory = $state("");
let initialized = false;
let gridEl: HTMLElement | undefined = $state();

/**
 * 清单事实在客户端可被手动刷新覆盖，所以列表存本地副本。
 * 不额外用 $effect 跟随 props：这个岛由 .astro 传入的 props 在挂载后不会变。
 */
let liveItems = $state<ProjectItem[]>(items);
let dataTime = $state<string | null>(inventoryTime);

/** 刷新三段态：idle → refreshing → idle / failed。 */
type RefreshPhase = "idle" | "refreshing" | "failed";
let refreshPhase = $state<RefreshPhase>("idle");

/**
 * 固定 UTC 格式：SSR 与客户端必须产出同一字符串，否则水合会不一致。
 */
function formatDataTime(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

/**
 * 手动刷新：只有用户显式点击才发起请求。
 * 遵循 maintaince.md 2.4 按需惰性加载契约——进入页面不拉取，刷新按钮即那个显式意图。
 */
async function refreshInventory() {
	if (refreshPhase === "refreshing") return;
	refreshPhase = "refreshing";
	try {
		const response = await fetch(url("/sites.json"), { cache: "no-store" });
		if (!response.ok) throw new Error(String(response.status));
		const data = (await response.json()) as RepoInventoryFile;
		const entries = Array.isArray(data.entries) ? data.entries : [];
		const byName = new Map(entries.map((entry) => [entry.name, entry]));
		liveItems = liveItems.map((item) => {
			const name = repoNameFromRepository(item.repository);
			const found = name ? byName.get(name) : undefined;
			return found
				? {
						...item,
						state: {
							pages: found.pages,
							accelerated: found.accelerated,
							pushedAt: found.pushedAt,
						},
					}
				: item;
		});
		if (typeof data.generatedAt === "string") dataTime = data.generatedAt;
		refreshPhase = "idle";
	} catch {
		refreshPhase = "failed";
	}
}

/** 筛选过渡三段态：loading 展示指示器 → out 指示器淡出 → idle 列表 stagger 揭幕 */
type FilterPhase = "idle" | "loading" | "out";
let phase = $state<FilterPhase>("idle");
let phaseTimers: ReturnType<typeof setTimeout>[] = [];

const enabledItems = $derived(
	liveItems.filter((item) => item.enable !== false),
);
/**
 * 分类 chips：配置里声明的分类保留人工标签与图标；数据里出现、但配置没声明的
 * 机器分类（repo-inventory 推断出的 site/tool/app/other）自动补一枚 chip。
 *
 * 标签来源三级：配置 → 内置词表 → 键名本身。内置词表只是「这批桶怎么念」，
 * 不是仓库清单——加一个仓库、改一个分类的归属都不需要碰这里。
 */
const CATEGORY_FALLBACK_ICON = "material-symbols:label-outline-rounded";
const CATEGORY_GLYPHS: Record<string, { label: string; icon: string }> = {
	theme: { label: "Theme", icon: "material-symbols:palette-outline-rounded" },
	site: { label: "Site", icon: "material-symbols:public-rounded" },
	app: { label: "App", icon: "material-symbols:apps-rounded" },
	tool: { label: "Tool", icon: "material-symbols:build-outline-rounded" },
	other: { label: "Other", icon: "material-symbols:label-outline-rounded" },
};
const activeCategories = $derived.by(() => {
	const configured = categories.filter((category) =>
		enabledItems.some((item) => item.category === category.key),
	);
	const known = new Set(categories.map((category) => category.key));
	const extra = [
		...new Set(
			enabledItems
				.map((item) => item.category)
				.filter((key): key is string => Boolean(key) && !known.has(key)),
		),
	]
		.sort((a, b) => a.localeCompare(b))
		.map((key) => ({
			key,
			label: CATEGORY_GLYPHS[key]?.label ?? key,
			icon: CATEGORY_GLYPHS[key]?.icon ?? CATEGORY_FALLBACK_ICON,
		}));
	return [...configured, ...extra];
});
const categoryItems = $derived(
	activeCategories.map((category) => ({
		value: category.key,
		label: category.label,
		leadingIcon: category.icon ?? "",
	})),
);

const filteredItems = $derived.by(() => {
	const normalized = query.trim().toLowerCase();
	return enabledItems.filter((item) => {
		if (selectedCategory && item.category !== selectedCategory) return false;
		if (!normalized) return true;
		// discovered 条目的 phase/summary 等字段可能缺省——
		// 空查询时上方短路不会触雷，一旦输入搜索词就是 undefined.toLowerCase()。
		return [
			item.title,
			item.summary,
			item.category,
			item.phase,
			item.year,
			...(item.technologies ?? []),
		].some((val) => (val ?? "").toLowerCase().includes(normalized));
	});
});

/** 分类筛选：指示器展示 → 淡出 → 网格 stagger 揭幕 */
function onCategoryChange() {
	phaseTimers.forEach(clearTimeout);
	phase = "loading";
	phaseTimers = [
		setTimeout(() => (phase = "out"), 300),
		setTimeout(() => (phase = "idle"), 300 + 150),
	];
}

// URL 参数同步（?category= / ?q=）
$effect(() => {
	const c = selectedCategory;
	const q = query;
	if (!initialized) return;
	const params = new URLSearchParams(window.location.search);
	params.delete("category");
	params.delete("q");
	if (c) params.set("category", c);
	if (q.trim()) params.set("q", q.trim());
	const qs = params.toString();
	history.replaceState(
		history.state,
		"",
		qs ? `?${qs}` : window.location.pathname,
	);
});

/** 瀑布流：复用文章列表的最短列打包（utils/masonry.ts）。
 * 有封面/无封面卡片高度天然混合，span 行数消除列间空洞；
 * ResizeObserver 处理换列数，过滤后的子项重建由 $effect 重排。 */
onMount(() => {
	const params = new URLSearchParams(window.location.search);
	selectedCategory = params.get("category") || "";
	query = params.get("q") || "";
	initialized = true;

	if (!gridEl) return;
	setupMasonry(gridEl);
	document.fonts?.ready.then(() => packMasonry(gridEl)).catch(() => {});
	return () => {
		phaseTimers.forEach(clearTimeout);
	};
});

$effect(() => {
	// 依赖 filteredItems 与 phase：过滤完成回到 idle 状态后重新打包
	filteredItems;
	if (phase === "idle" && gridEl) {
		requestAnimationFrame(() => packMasonry(gridEl));
	}
});
</script>

<Card color="var(--card-bg)" radius="l" class="projects-section px-8 py-6">
	<PageHeader
		icon="material-symbols:deployed-code-outline-rounded"
		{title}
		{subtitle}
	/>

	{#if enabledItems.length > 0}
		<div class="projects-section__tools">
			<div class="projects-section__search-row">
				<div class="projects-section__search">
					<TextField
						type="search"
						bind:value={query}
						placeholder={i18n(I18nKey.search)}
						label={i18n(I18nKey.search)}
						hideLabel
						variant="outlined"
						class="!rounded-(--shape-corner-l)"
					>
						<Icon slot="leading" icon="material-symbols:search-rounded" aria-hidden="true" />
					</TextField>
					{#if query}
						<button
							type="button"
							class="projects-section__search-clear"
							aria-label={i18n(I18nKey.clear)}
							onclick={() => (query = "")}
						>
							<Icon icon="material-symbols:close-rounded" aria-hidden="true" />
						</button>
					{/if}
				</div>
			</div>

			<div class="projects-section__filter-row">
				{#if categoryItems.length > 1}
					<div
						class="projects-section__chips"
						aria-label={i18n(I18nKey.projectCategories)}
					>
						<Chips
							items={categoryItems}
							variant="filter"
							bind:value={selectedCategory}
							onchange={onCategoryChange}
						/>
					</div>
				{/if}
				{#if filteredItems.length > 0}
					<p class="projects-section__count" aria-live="polite">
						{filteredItems.length} {i18n(I18nKey.projectsCounts)}
					</p>
				{/if}
			</div>
		</div>
	{/if}

	{#if dataTime}
		<div class="projects-section__status" data-projects-status>
			<span class="projects-section__status-time">
				{i18n(I18nKey.statsUpdated)} · {formatDataTime(dataTime)}
			</span>
			<button
				type="button"
				class="projects-section__refresh"
				data-projects-refresh
				data-refreshing={refreshPhase === "refreshing"}
				disabled={refreshPhase === "refreshing"}
				onclick={refreshInventory}
			>
				<Icon icon="material-symbols:refresh-rounded" aria-hidden="true" />
				{refreshPhase === "refreshing"
					? i18n(I18nKey.projectsRefreshing)
					: i18n(I18nKey.projectsRefresh)}
			</button>
			{#if refreshPhase === "failed"}
				<span class="projects-section__refresh-error" role="status">
					{i18n(I18nKey.projectsRefreshFailed)}
				</span>
			{/if}
		</div>
	{/if}

	{#if phase !== "idle"}
		<!-- 筛选过渡：contained 指示器展示后淡出，再由网格 stagger 揭幕 -->
		<div
			class="projects-section__loading"
			class:projects-section__loading--out={phase === "out"}
		>
			<LoadingIndicator contained size={64} />
		</div>
	{:else if filteredItems.length > 0}
		{#key `${selectedCategory}|${query}`}
			<div
				class="projects-section__grid"
				aria-live="polite"
				bind:this={gridEl}
			>
				{#each filteredItems as project, index (project.key)}
					<ProjectCard {project} delay={Math.min(index, 7) * 45} />
				{/each}
			</div>
		{/key}
	{:else}
		<div class="projects-section__empty">
			<Icon icon="material-symbols:folder-off-outline-rounded" aria-hidden="true" />
			<span>{i18n(I18nKey.projectsNoResults)}</span>
		</div>
	{/if}
</Card>

<style lang="stylus">
@import "../../styles/breakpoints.styl"

.projects-section
	display: block

	@media (max-width: bp-sm - 1px)
		padding: 1rem 0.75rem

	&__tools
		display: flex
		flex-direction: column
		gap: 0.875rem
		padding-bottom: 1.25rem
		border-bottom: 1px solid var(--outline-variant)

	/* 清单数据时间 + 手动刷新：中性描边，与卡片上的镜像徽章同一视觉语言 */
	&__status
		display: flex
		flex-wrap: wrap
		align-items: center
		gap: 0.75rem
		padding-bottom: 0.875rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-medium)

	&__status-time
		font-variant-numeric: tabular-nums

	&__refresh
		display: inline-flex
		align-items: center
		gap: 0.3125rem
		padding: 0.25rem 0.625rem
		border-radius: var(--shape-corner-full)
		border: 1px solid var(--outline-variant)
		background: transparent
		color: var(--primary)
		font: var(--m3e-type-label-medium)
		font-weight: 600
		cursor: pointer
		transition:
			background-color var(--m3e-duration-short) var(--m3e-easing-standard),
			border-color var(--m3e-duration-short) var(--m3e-easing-standard)

		&:hover:not(:disabled)
			background: unquote("color-mix(in oklab, var(--primary) 8%, transparent)")
			border-color: unquote("color-mix(in oklab, var(--primary) 24%, var(--outline-variant))")

		&:disabled
			cursor: progress
			opacity: 0.72

		> :global(svg)
			width: 1rem
			height: 1rem

		&[data-refreshing="true"] > :global(svg)
			animation: projects-refresh-spin 1s linear infinite

	&__refresh-error
		color: var(--error)

	&__search-row
		display: flex
		align-items: center
		width: 100%

	&__search
		position: relative
		width: 100%
		max-width: 32rem

		:global(.m3-text-field)
			width: 100%

	&__search-clear
		position: absolute
		right: 0.5rem
		top: 50%
		transform: translateY(-50%)
		display: inline-flex
		flex-shrink: 0
		align-items: center
		justify-content: center
		width: 1.75rem
		height: 1.75rem
		padding: 0.25rem
		border: none
		background: none
		color: var(--on-surface-variant)
		cursor: pointer
		border-radius: var(--shape-corner-full)
		> :global(svg)
			width: 1.25rem
			height: 1.25rem
		&:hover
			background: unquote("color-mix(in oklab, var(--on-surface-variant) 8%, transparent)")

	&__filter-row
		display: flex
		flex-wrap: wrap
		align-items: center
		justify-content: space-between
		gap: 0.75rem
		width: 100%

	&__chips
		flex: 1
		min-width: 0
		overflow-x: auto
		scrollbar-width: none
		&::-webkit-scrollbar
			display: none

	&__count
		margin: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		white-space: nowrap

	/* 筛选过渡：区块位置的大号 contained LoadingIndicator（out = 淡出退场） */
	&__loading
		display: flex
		align-items: center
		justify-content: center
		min-height: 11rem
		padding-top: 1.5rem

		&--out
			animation: project-loading-out var(--m3e-duration-short) var(--m3e-easing-emphasized-accelerate) both

	&__empty
		display: flex
		flex-direction: column
		align-items: center
		justify-content: center
		gap: 0.875rem
		min-height: 12rem
		padding-top: 1.5rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-large)

		> :global(svg)
			width: 2.75rem
			height: 2.75rem
			color: var(--outline)

	&__grid
		display: grid
		grid-template-columns: minmax(0, 1fr)
		gap: 0.75rem
		margin-top: 1.25rem

		/* 瀑布流：仅 ≥md（单列下 packMasonry 自动清空定位，保持普通行距）。
		   约定与 PostPage/masonry.ts 同步：auto-rows 8px、row-gap 0、
		   行距 16px 烘焙进 span（column-gap 与 ROW_GAP 同值） */
		@media (min-width: bp-md)
			grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr))
			align-items: start
			grid-auto-rows: 8px
			row-gap: 0
			column-gap: var(--m3e-space-4)

/* 指示器退场：淡出 + 轻微收拢（reduced-motion 由全局规则压至终态） */
@keyframes project-loading-out
	from
		opacity: 1
		transform: none
	to
		opacity: 0
		transform: scale(0.96)

/* 手动刷新进行中：刷新图标自转。
   keyframes 必须留在 .projects-section 块之外——Stylus 里列 0 的规则会闭合所有
   打开的块，插在中间会让其后的 &__… 全部失去父级，编译出非法 CSS。 */
@keyframes projects-refresh-spin
	from
		transform: rotate(0deg)
	to
		transform: rotate(360deg)
</style>
