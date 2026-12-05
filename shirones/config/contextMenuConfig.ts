import type { ContextMenuConfig } from "@/types/contextMenuConfig";
import { withUserConfig } from "../user/_overlay.ts";

/** Optional desktop context-menu enhancement. */
export const contextMenuConfig: ContextMenuConfig = withUserConfig(
	"contextMenu",
	{
		enable: true,
		actions: ["copySelection", "backToTop", "sharePageLink"],
	},
);
