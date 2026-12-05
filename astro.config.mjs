import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import mellowPlayer, {
	getDefaultPlayerLabels,
} from "@shirone-plugins/mellow-player";
import whatImDoing from "@shirone-plugins/what-im-doing";
import { defineConfig } from "astro/config";
import shirones from "shirones";
import { siteConfig } from "./shirones/config/siteConfig.ts";

function withBase(path, base = "/") {
	const normalizedBase = base.endsWith("/") ? base : `${base}/`;
	const cleanPath = path.replace(/^\/+/, "");
	return `${normalizedBase}${cleanPath}`;
}

const MELLOW_ENGINE_ASSET = "/vendor/mellow-player.js";

function resolveMellowEngineUrl() {
	if (process.env.MELLOW_ENGINE_URL) return process.env.MELLOW_ENGINE_URL;
	const bundled = fileURLToPath(
		new URL(`./public${MELLOW_ENGINE_ASSET}`, import.meta.url),
	);
	return existsSync(bundled)
		? withBase(MELLOW_ENGINE_ASSET, siteConfig.base ?? "/")
		: null;
}

const lang = siteConfig.lang ?? "zh_CN";

export default defineConfig({
	integrations: [
		whatImDoing({
			endpoint: "https://api.mango-mesa.ccwu.cc/activity",
			routeFilter: ["/MangoMesa"],
		}),
		mellowPlayer({
			engine: "auto",
			engineUrl: resolveMellowEngineUrl(),
			diagnostics: true,
			labels: getDefaultPlayerLabels(lang),
			routeFilter: ["/MangoMesa"],
			ticket: {
				endpoint: "/api/mp-ticket",
				hosts: ["cdn-oracle.isui.ren"],
			},
		}),
		shirones(),
	],
});
