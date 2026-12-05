import { join } from "node:path";
import type { ShironesPlugin } from "@/types/plugin";

export default {
	name: "custom-routes",
	setup(api) {
		api.routes.replace("/[...page]", "shirones/pages/home.astro");
		api.routes.replace("/moments", "shirones/pages/moments.astro");
		api.routes.replace("/games", "shirones/pages/games.astro");
		api.routes.replace("/projects", "shirones/pages/projects.astro");
		api.icons.scan(join(api.paths.projectRoot, "shirones/pages"));
		api.icons.scan(join(api.paths.projectRoot, "shirones/components"));
	},
} satisfies ShironesPlugin;
