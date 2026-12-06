import { expect, test } from "@playwright/test";
import { siteConfig } from "../shirones/config/siteConfig.ts";

const rawBase = siteConfig.base ?? "/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
const route = (path = "") => `${base}${path.replace(/^\/+/, "")}`;

test.describe("Shirone package-mode smoke checks", () => {
	test("home mixed feed renders posts & moments, rainbow bio, fixed theme, zero Bahnhof UI, and SVG icons", async ({
		page,
	}) => {
		const consoleErrors: string[] = [];
		const pageErrors: string[] = [];
		const httpErrors: string[] = [];
		page.on("console", (msg) => {
			if (msg.type() === "error") consoleErrors.push(msg.text());
		});
		page.on("response", (res) => {
			if (res.status() >= 400) {
				httpErrors.push(`${res.status()} ${res.url()}`);
			}
		});
		page.on("pageerror", (err) => pageErrors.push(err.message));

		await page.goto(route());
		await page.waitForSelector("#post-list");

		const feedMoments = await page.locator(".m3-feed-moment-card").count();
		expect(feedMoments).toBeGreaterThan(0);

		const hasRainbowBio = await page
			.locator(".m3-profile__bio.bio-rainbow")
			.count();
		expect(hasRainbowBio).toBe(1);

		await expect(page.locator(".m3-profile__shuttle-capsule")).toHaveCount(0);

		const profileSvgPaths = await page
			.locator(".m3-profile__links svg path")
			.count();
		expect(profileSvgPaths).toBeGreaterThan(0);

		const hue = await page.evaluate(() =>
			document.documentElement.style.getPropertyValue("--hue").trim(),
		);
		expect(hue).toBe("85");

		expect(httpErrors).toEqual([]);
		expect(pageErrors).toEqual([]);
		expect(consoleErrors).toEqual([]);
	});

	test("Swup navigation works across projects, games, moments, devices, and dynamic-svg post", async ({
		page,
	}) => {
		const pageErrors: string[] = [];
		page.on("pageerror", (err) => pageErrors.push(err.message));

		await page.goto(route());
		await page.waitForSelector("#swup-container");

		await page.goto(route("posts/welcome-to-shirone/"));
		await expect(
			page.locator('svg[data-dynamic-svg="true"]').first(),
		).toBeVisible();
		await expect(page.locator("h1")).toHaveCount(1);

		await page.goto(route("projects/"));
		await expect(page.locator(".projects-section")).toBeVisible();

		await page.goto(route("games/"));
		await expect(page.locator(".steam-recent")).toBeVisible();

		await page.goto(route("moments/"));
		await expect(page.locator(".moment-card").first()).toBeVisible();

		await page.goto(route("devices/"));
		await expect(page.locator(".device-card").first()).toBeVisible();

		expect(pageErrors).toEqual([]);
	});
});
