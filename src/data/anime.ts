/**
 * 番剧收藏本地数据源
 * 用于番剧展示页：/anime/
 */

export type AnimeStatus =
	| "watching"
	| "completed"
	| "planned"
	| "onHold"
	| "dropped";

export interface AnimeItem {
	title: string;
	cover?: string;
	link?: string;
	status: AnimeStatus;
	rating: number;
	progress: { watched: number; total: number };
	description?: string;
	year: string;
	studio?: string;
	genres: string[];
	period?: { start: string; end: string };
}

/** 本地兜底数据（B 站快照为主数据源，此处保持为空） */
export const animeData: AnimeItem[] = [];
