import { join } from "node:path";
import { rehypeDynamicSvg } from "@shirone-plugins/dynamic-svg";
import { remarkStripFirstH1 } from "@shirone-plugins/strip-first-h1";
import type { ShironesPlugin } from "@/types/plugin";

export default {
	name: "custom-markdown-plugins",
	setup(api) {
		api.markdown.remark(remarkStripFirstH1, { at: "before-directive" });
		api.markdown.rehype(
			[
				rehypeDynamicSvg,
				{
					pretext: { enabled: true },
					publicDir: join(api.paths.projectRoot, "public"),
					contentDir: api.paths.contentDir,
				},
			],
			{ at: "before-components" },
		);
	},
} satisfies ShironesPlugin;
