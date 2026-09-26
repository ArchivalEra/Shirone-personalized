import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { siteConfig } from "../../src/config/siteConfig.ts";

/**
 * Verifies that the Mellow-Player surface takes over `::artplayer` embeds, and
 * that the engine module is never fetched before a reader asks for it.
 *
 * Two throwaway prerequisites, which is why this file skips itself when they
 * are absent rather than failing:
 *
 * - `src/content/posts/mellow-verify.md` — one non-Matroska and one Matroska
 *   embed. It lives in the content-synced mount, so it is not committed.
 * - `public/vendor/mellow-player.js` — produced by
 *   `MELLOW_PLAYER_DIR=… node scripts/plugins/vendor-engine.mjs`.
 */
const FIXTURE = fileURLToPath(
	new URL("../../src/content/posts/mellow-verify.md", import.meta.url),
);
const ENGINE_BUNDLE = fileURLToPath(
	new URL("../../public/vendor/mellow-player.js", import.meta.url),
);

test.skip(
	!existsSync(FIXTURE) || !existsSync(ENGINE_BUNDLE),
	"needs the mellow-verify fixture post and a vendored engine bundle",
);

const base =
	siteConfig.base && siteConfig.base !== "/"
		? siteConfig.base.replace(/\/$/, "")
		: "";
const POST_PATH = `${base}/posts/mellow-verify/`;
const ENGINE_PATH = "/vendor/mellow-player.js";

function trackEngineRequests(page: import("@playwright/test").Page): string[] {
	const requests: string[] = [];
	page.on("request", (request) => {
		if (request.url().includes(ENGINE_PATH)) requests.push(request.url());
	});
	return requests;
}

async function openPost(page: import("@playwright/test").Page) {
	await page.goto(POST_PATH, { waitUntil: "domcontentloaded" });
	await page.waitForFunction(
		() =>
			document.documentElement.style
				.getPropertyValue("--mc-primary")
				.trim()
				.startsWith("#"),
		undefined,
		{ timeout: 20_000 },
	);
	// The enhancement is deferred until a Swup replacement or the initial pass
	// finishes; waiting on the surface is the honest readiness signal.
	await expect(page.locator(".mp__stage")).toHaveCount(2, { timeout: 20_000 });
}

test.describe("Mellow-Player surface", () => {
	test("takes over the SSR embeds and picks an engine per container", async ({
		page,
	}) => {
		const engineRequests = trackEngineRequests(page);
		await openPost(page);

		const figures = page.locator("figure[data-artplayer]");
		await expect(figures).toHaveCount(2);

		await expect(figures.nth(0)).toHaveAttribute("data-mp-engine", "native");
		await expect(figures.nth(0)).toHaveAttribute(
			"data-mp-engine-reason",
			"non-matroska-source",
		);
		await expect(figures.nth(1)).toHaveAttribute("data-mp-engine", "mellow");
		await expect(figures.nth(1)).toHaveAttribute(
			"data-mp-engine-reason",
			"matroska-source",
		);

		// Each embed is claimed exactly once and marked as enhanced.
		await expect(figures.nth(0)).toHaveAttribute("data-mp-enhanced", "true");
		await expect(figures.nth(1)).toHaveAttribute("data-mp-enhanced", "true");

		// The server-rendered element keeps its place in the markup but must be
		// out of both layout and the accessibility tree. Scoped to a direct
		// child, because the native engine contributes an element of its own.
		const videos = page.locator("figure[data-artplayer] > video");
		await expect(videos).toHaveCount(2);
		for (const index of [0, 1]) {
			await expect(videos.nth(index)).toBeHidden();
		}

		// The surface renders localized, token-driven chrome.
		await expect(
			page.locator('figure[data-artplayer] .mp__button--primary').first(),
		).toHaveAttribute("aria-label", "播放");
		await expect(
			page.locator('figure[data-artplayer] .mp__range--seek').first(),
		).toHaveAttribute("aria-label", "播放进度");

		// Both surfaces are mounted and neither has been asked to load.
		expect(engineRequests).toEqual([]);
	});

	test("fetches the engine module only once a reader presses play", async ({
		page,
	}) => {
		const engineRequests = trackEngineRequests(page);
		await openPost(page);
		expect(engineRequests).toEqual([]);

		// The native embed must never pull the engine, even when played: the
		// Matroska-only engine would refuse its container anyway.
		await page
			.locator('figure[data-mp-engine="native"] .mp__button--primary')
			.click();
		await page.waitForTimeout(800);
		expect(engineRequests).toEqual([]);

		// The Matroska embed pulls it exactly once, on intent.
		await page
			.locator('figure[data-mp-engine="mellow"] .mp__button--primary')
			.click();
		await expect.poll(() => engineRequests.length, { timeout: 15_000 }).toBe(1);

		// The source does not exist, so the surface must report the failure
		// rather than hang on an opaque promise.
		await expect(page.locator(".mp__status--failed").first()).toBeVisible({
			timeout: 15_000,
		});
	});
});
