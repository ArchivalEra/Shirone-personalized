import type { AlbumsConfig } from "@/types/albumsConfig.ts";
import { withUserConfig } from "../user/_overlay.ts";

export const albumsConfig: AlbumsConfig = withUserConfig("albums", {
	enable: true,
	title: "$t:albums",
	description: "$t:albumsBanner",
});
