import type { MomentsConfig } from "@/types/momentsConfig.ts";
import { withUserConfig } from "../user/_overlay.ts";

export const momentsConfig: MomentsConfig = withUserConfig("moments", {
	enable: true,
	title: "$t:moments",
	description: "$t:momentsBanner",
});
