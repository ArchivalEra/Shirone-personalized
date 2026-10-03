<script lang="ts">
/**
 * Steam「最近在玩」展示块：纯 SSR 组件（构建期快照平面）。
 * 数据在构建期由 steam-sync --recent 落盘并经 props 传入，
 * 无运行时 fetch、无水合脚本——本组件不挂 client: 指令，零客户端 JS。
 */
import AccentBar from "@components/atoms/display/AccentBar.svelte";
import GameRecentCard from "@components/molecules/GameRecentCard.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import type { RecentGameItem } from "@/types/gamesConfig";

let {
	games = [] as RecentGameItem[],
	title = i18n(I18nKey.gamesRecentTitle),
}: {
	games?: RecentGameItem[];
	title?: string;
} = $props();
</script>

<section class="games-recent" aria-label={title}>
	<header class="games-recent__header">
		<AccentBar size="small" />
		<h2 class="games-recent__title">{title}</h2>
	</header>

	{#if games.length}
		<div class="games-recent__grid">
			{#each games as game, index (game.appid)}
				<GameRecentCard {game} delay={index * 60} />
			{/each}
		</div>
	{:else}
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
		display: flex
		align-items: center
		font: var(--m3e-type-body-medium)
		color: var(--on-surface-variant)
</style>
