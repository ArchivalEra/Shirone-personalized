import type { CollectionEntry } from "astro:content";
import type { MomentItem } from "@/utils/content-utils";

export interface MomentAuthor {
	name: string;
	avatar: string;
	avatarSrcset?: string;
	avatarWidth?: number;
	avatarHeight?: number;
	url: string;
}

export type PostFeedItem = {
	type: "post";
	id: string;
	pinned: boolean;
	published: Date;
	data: CollectionEntry<"posts">;
};

export type MomentFeedItem = {
	type: "moment";
	id: string;
	pinned: boolean;
	published: Date;
	data: MomentItem;
};

export type FeedItem = PostFeedItem | MomentFeedItem;
