/**
 * 歌墙页数据源（纯内容）。
 *
 * 复用 timeline 模板的 TimelineItem 结构，由主题仓 `src/pages/song-wall.astro`
 * 经 `resolveTimelineData(songWallConfig, songWallData)` 消费。
 *
 * 字段说明：
 * - title：歌曲/专辑/现场名称
 * - date：发行或现场日期（如 "2026.08" 或 "2024.09 – 2026.06"）
 * - category：对应 songWallConfig.categories 的 key（album / single / live / playlist）
 * - subtitle：艺术家/厂牌
 * - description：简介
 * - highlights：要点（如曲目亮点、现场特色）
 * - tags：风格标签
 * - links：外链（Spotify / NetEase / B站现场等）
 * - icon：Iconify 图标名
 * - featured：是否重点推荐
 *
 * 类型与主题仓 `src/types/timelineConfig.ts` 的 TimelineItem 结构一致；
 * content:sync 物化后由主题仓 `astro check` 校验类型一致性。
 */

export interface TimelineLink {
	label: string;
	url: string;
	icon?: string;
}

export interface TimelineItem {
	enable?: boolean;
	title: string;
	date: string;
	category?: string;
	subtitle?: string;
	location?: string;
	description?: string;
	highlights?: string[];
	tags?: string[];
	links?: TimelineLink[];
	icon?: string;
	featured?: boolean;
}

export const songWallData: TimelineItem[] = [
	// 用户后续自行填充歌曲数据。
	// 字段示例见上方 TimelineItem 接口注释；icon 用 Iconify 图标名。
];
