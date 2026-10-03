<script lang="ts">
/**
 * 最近游玩卡片（分子）：Steam「最近在玩」区块的紧凑横屏卡。
 * 与 GameCard 的区别：无状态 pill / 评分 / 简评，只有封面、游戏名与
 * 近两周时长，整卡外链到 Steam 商店页——它是一张"正在发生"的快照，
 * 不是一份档案。
 */
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { reveal } from "@utils/motion";
import type { RecentGameItem } from "@/types/gamesConfig";

let { game, delay = 0 }: { game: RecentGameItem; delay?: number } = $props();

let coverFailed = $state(false);

const storeUrl = $derived(`https://store.steampowered.com/app/${game.appid}/`);
const showCover = $derived(Boolean(game.cover) && !coverFailed);
const hoursLabel = $derived(
	game.hours2weeks === undefined
		? ""
		: `${i18n(I18nKey.gamesRecentPlaytime)} ${game.hours2weeks.toFixed(1)} ${i18n(I18nKey.gamesHours)}`,
);
</script>

<a
	class="game-recent-card"
	href={storeUrl}
	target="_blank"
	rel="noopener noreferrer"
	style={`--reveal-delay: ${delay}ms;`}
	use:reveal
>
	<div class="game-recent-card__banner">
		{#if showCover}
			<img
				class="game-recent-card__cover"
				src={game.cover}
				alt={game.name}
				loading="lazy"
				decoding="async"
				onerror={() => (coverFailed = true)}
			/>
		{:else}
			<span class="game-recent-card__banner-icon" aria-hidden="true">
				<Icon icon="material-symbols:sports-esports-outline-rounded" />
			</span>
		{/if}
	</div>
	<div class="game-recent-card__body">
		<span class="game-recent-card__name">{game.name}</span>
		{#if hoursLabel}
			<span class="game-recent-card__hours">{hoursLabel}</span>
		{/if}
	</div>
</a>

<style lang="stylus">
.game-recent-card
	display: flex
	flex-direction: column
	overflow: hidden
	background: var(--card-bg)
	border: 1px solid var(--outline-variant)
	border-radius: var(--shape-corner-l)
	text-decoration: none
	transition:
		border-color var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		box-shadow var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)

	&:hover
		border-color: var(--outline)
		box-shadow: var(--m3e-elevation-2)
		transform: translateY(-2px)

	&__banner
		position: relative
		display: flex
		align-items: center
		justify-content: center
		width: 100%
		aspect-ratio: 16 / 9
		flex-shrink: 0
		overflow: hidden
		background: linear-gradient(150deg,
			unquote("color-mix(in oklab, var(--tertiary) 14%, var(--surface-container-low))"),
			var(--surface-container-high))

	&__cover
		position: absolute
		inset: 0
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		transition: transform var(--m3e-duration-long) var(--m3e-easing-emphasized-decelerate)

		.game-recent-card:hover &
			transform: scale(1.04)

	&__banner-icon
		font-size: 2.2rem
		color: var(--on-surface-variant)

	&__body
		display: flex
		flex-direction: column
		gap: 2px
		padding: 10px 12px 12px

	&__name
		font: var(--m3e-type-title-medium)
		color: var(--on-surface)
		overflow: hidden
		text-overflow: ellipsis
		white-space: nowrap

	&__hours
		font: var(--m3e-type-label-medium)
		color: var(--on-surface-variant)
</style>
