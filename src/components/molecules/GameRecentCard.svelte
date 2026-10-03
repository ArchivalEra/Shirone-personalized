<script lang="ts">
/**
 * 最近游玩卡片（分子）：Steam「最近在玩」区块的紧凑横屏卡。
 * 与 GameCard 的区别：无状态 pill / 评分 / 简评，只有封面、游戏名与
 * 近两周时长，整卡外链到 Steam 商店页——它是一张"正在发生"的快照，
 * 不是一份档案。
 *
 * 纯 SSR 组件（构建期快照平面）：不挂 client: 指令、零客户端 JS。
 * 封面走 background-image 双层（URL 失败时渐变底层自然露出，无破图
 * 元素），因此没有也不需要 GameCard 的 onerror 状态机；游戏名在
 * 卡片正文里有真实文本，装饰性封面用空 alt 语义即可。
 */
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import type { RecentGameItem } from "@/types/gamesConfig";

let { game }: { game: RecentGameItem } = $props();

const storeUrl = $derived(`https://store.steampowered.com/app/${game.appid}/`);
const hoursLabel = $derived(
	game.hours2weeks === undefined
		? ""
		: `${i18n(I18nKey.gamesRecentPlaytime)} ${game.hours2weeks.toFixed(1)} ${i18n(I18nKey.gamesHours)}`,
);
const coverStyle = $derived(
	game.cover ? `background-image: url("${game.cover}")` : undefined,
);
</script>

<a
	class="game-recent-card"
	href={storeUrl}
	target="_blank"
	rel="noopener noreferrer"
>
	<div
		class="game-recent-card__banner"
		style={coverStyle}
		role="img"
		aria-label={game.name}
	></div>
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

	/* 封面：内联 style 提供 url() 层，这里补尺寸与渐变底层——
	   URL 404 时该层不绘制，渐变直接可见，无需任何 JS 参与回退 */
	&__banner
		position: relative
		display: flex
		align-items: center
		justify-content: center
		width: 100%
		aspect-ratio: 16 / 9
		flex-shrink: 0
		overflow: hidden
		background-color: var(--surface-container-high)
		background-size: cover
		background-position: center
		background-repeat: no-repeat

		&::before
			content: ""
			position: absolute
			inset: 0
			z-index: -1
			background: linear-gradient(150deg,
				unquote("color-mix(in oklab, var(--tertiary) 14%, var(--surface-container-low))"),
				var(--surface-container-high))

		.game-recent-card:hover &
			filter: brightness(1.05)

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
