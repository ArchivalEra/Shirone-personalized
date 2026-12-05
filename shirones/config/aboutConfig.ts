import type { AboutConfig } from "@/types/aboutConfig.ts";
import { withUserConfig } from "../user/_overlay.ts";

export const aboutConfig: AboutConfig = withUserConfig("about", {
	enable: true,
	title: "$t:about",
	description: "$t:about",
});
