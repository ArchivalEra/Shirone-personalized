import type { TimelineConfig } from "@/types/timelineConfig";
import { withUserConfig } from "../utils/config-overlay.ts";

/**
 * 歌墙页行为与展示配置。
 *
 * 复用 timeline 模板（TimelineSection.svelte + TimelineItem 数据结构），
 * 但数据源来自 `src/data/song-wall.ts`（由内容仓 `data/song-wall.ts` 经
 * content:sync 物化），与时间线页数据互不污染。
 *
 * - enable：页面总开关；false 时导航入口同步隐藏，访问 /song-wall/ 跳转 404；
 * - categories：筛选分类清单（数组顺序即页面顶部 Chips 顺序）；
 * - order：排序方向，默认 "desc"（最新在前）；
 * - disabledTitles：可选被禁用的歌曲标题列表；
 *
 * 注：歌墙的具体节点数据请在 `src/data/song-wall.ts` 中维护。
 */
export const songWallConfig: TimelineConfig = withUserConfig("song-wall", {
	enable: true,
	categories: [
		{
			key: "album",
			label: "Albums",
			icon: "material-symbols:album-rounded",
		},
		{
			key: "single",
			label: "Singles",
			icon: "material-symbols:music-note-rounded",
		},
		{
			key: "live",
			label: "Live",
			icon: "material-symbols:mic-rounded",
		},
		{
			key: "playlist",
			label: "Playlists",
			icon: "material-symbols:queue-music-rounded",
		},
	],
	order: "desc",
	// disabledTitles: [],
});
