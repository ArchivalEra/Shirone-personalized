<script lang="ts">
/**
 * Steam「最近在玩」区块（有机体）：运行时按需平面。
 * - 进入视口（client:visible）后才发一次请求；8s 超时熔断，失败静默降级为
 *   友好空状态，绝不阻塞/破坏页面主体；
 * - 响应做字段白名单清洗（RecentGameItem），条数以 maxItems 封顶；
 * - 组件随 Swup 页面替换销毁，$effect 清理函数负责中止在途请求，
 *   不存在跨页回写；
 * - enable:false 时本组件根本不会渲染（零 DOM / 零请求 / 零脚本）。
 */
import GameRecentCard from "@components/molecules/GameRecentCard.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { onMount } from "svelte";
import type { RecentGameItem } from "@/types/gamesConfig";

let {
	endpoint,
	maxItems = 4,
	title = i18n(I18nKey.gamesRecentTitle),
}: {
	endpoint: string;
	maxItems?: number;
	title?: string;
} = $props();

const REQUEST_TIMEOUT_MS = 8_000;

type Phase = "loading" | "ok" | "empty" | "error";
let phase = $state<Phase>("loading");
let games = $state<RecentGameItem[]>([]);

/** 端点响应白名单清洗：只认已知字段，条数封顶。 */
function sanitize(payload: unknown, cap: number): RecentGameItem[] {
	const raw =
		typeof payload === "object" && payload !== null && "games" in payload
			? (payload as { games: unknown }).games
			: null;
	if (!Array.isArray(raw)) return [];
	const out: RecentGameItem[] = [];
	for (const item of raw) {
		if (typeof item !== "object" || item === null) continue;
		const record = item as Record<string, unknown>;
		const appid = Number(record.appid);
		const name = typeof record.name === "string" ? record.name : "";
		const cover = typeof record.cover === "string" ? record.cover : "";
		if (!Number.isFinite(appid) || appid <= 0 || !name || !cover) continue;
		const hours2weeks = Number(record.hours2weeks);
		const hoursTotal = Number(record.hoursTotal);
		out.push({
			appid,
			name,
			cover,
			hours2weeks: Number.isFinite(hours2weeks) ? hours2weeks : undefined,
			hoursTotal: Number.isFinite(hoursTotal) ? hoursTotal : undefined,
		});
		if (out.length >= cap) break;
	}
	return out;
}

onMount(() => {
	let alive = true;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

	(async () => {
		try {
			const response = await fetch(endpoint, {
				signal: controller.signal,
				headers: { Accept: "application/json" },
			});
			if (!alive) return;
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const contentType = response.headers.get("content-type") || "";
			if (!contentType.includes("application/json")) {
				throw new Error("unexpected content-type");
			}
			const payload = await response.json();
			if (!alive) return;
			const list = sanitize(payload, maxItems);
			games = list;
			phase = list.length ? "ok" : "empty";
		} catch (error) {
			if (!alive) return;
			if ((error as Error)?.name === "AbortError") return;
			console.warn("[games-recent] fetch failed:", (error as Error)?.message);
			phase = "error";
		} finally {
			clearTimeout(timer);
		}
	})();

	return () => {
		alive = false;
		controller.abort();
	};
});
</script>

<section class="games-recent" aria-label={title}>
	<header class="games-recent__header">
		<span class="games-recent__icon" aria-hidden="true">
			<Icon icon="material-symbols:schedule-rounded" />
		</span>
		<h2 class="games-recent__title">{title}</h2>
	</header>

	{#if phase === "loading"}
		<div class="games-recent__state" role="status">
			<span class="games-recent__spinner" aria-hidden="true"></span>
		</div>
	{:else if phase === "ok"}
		<div class="games-recent__grid">
			{#each games as game, index (game.appid)}
				<GameRecentCard {game} delay={index * 60} />
			{/each}
		</div>
	{:else}
		<!-- 空态与失败态共用同一条友好文案：静默降级，不暴露网络细节 -->
		<p class="games-recent__state" role="status">
			{i18n(I18nKey.gamesRecentEmpty)}
		</p>
	{/if}
</section>

<style lang="stylus">
.games-recent
	margin: 8px 0 28px

	&__header
		display: flex
		align-items: center
		gap: 8px
		margin-bottom: 14px

	&__icon
		display: inline-flex
		font-size: 1.25rem
		color: var(--primary)

	&__title
		margin: 0
		font: var(--m3e-type-title-large)
		color: var(--on-surface)

	&__grid
		display: grid
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr))
		gap: 14px

	&__state
		margin: 0
		min-height: 64px
		display: flex
		align-items: center
		font: var(--m3e-type-body-medium)
		color: var(--on-surface-variant)

	&__spinner
		width: 22px
		height: 22px
		border-radius: 50%
		border: 2px solid var(--outline-variant)
		border-top-color: var(--primary)
		animation: games-recent-spin 0.9s linear infinite

	@keyframes games-recent-spin
		to
			transform: rotate(360deg)

	@media (prefers-reduced-motion: reduce)
		&__spinner
			animation-duration: 2.4s
</style>
