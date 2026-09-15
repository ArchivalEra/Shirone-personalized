import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
	filterByDisabledKeys,
	resolveDevicesData,
	resolveProjectsData,
	resolveSkillsData,
	resolveTimelineData,
} from "../src/utils/feature-data.ts";

describe("Feature Data & Resolver Tests", () => {
	it("filterByDisabledKeys correctly filters items by key/id/name/title", () => {
		const items = [
			{ key: "item-1", name: "One" },
			{ key: "item-2", name: "Two" },
			{ key: "item-3", name: "Three" },
		];

		const filtered = filterByDisabledKeys(items, ["item-2"]);
		assert.equal(filtered.length, 2);
		assert.deepEqual(
			filtered.map((i) => i.key),
			["item-1", "item-3"],
		);
	});

	it("resolveProjectsData applies disabledKeys correctly", () => {
		const all = resolveProjectsData({ enable: true, categories: [] });
		assert.ok(all.length > 0, "should have at least one project");
		// pick the first key and disable it, confirm it disappears
		const targetKey = all[0].key;
		const filtered = resolveProjectsData({
			enable: true,
			categories: [],
			disabledKeys: [targetKey],
		});
		assert.ok(!filtered.some((p) => p.key === targetKey));
		// remaining items are still present
		if (all.length > 1) {
			assert.ok(filtered.some((p) => p.key === all[1].key));
		}
	});

	it("resolveSkillsData applies disabledNames correctly", () => {
		const all = resolveSkillsData({ enable: true, categories: [] });
		assert.ok(all.length > 0, "should have at least one skill");
		const targetName = all[0].name;
		const filtered = resolveSkillsData({
			enable: true,
			categories: [],
			disabledNames: [targetName],
		});
		assert.ok(!filtered.some((s) => s.name === targetName));
	});

	it("resolveTimelineData applies disabledTitles and order correctly", () => {
		const all = resolveTimelineData({ enable: true, categories: [], order: "asc" });
		assert.ok(all.length > 0, "should have at least one timeline item");
		// asc: earlier date first
		if (all.length > 1) {
			assert.ok(
				new Date(all[0].date) <= new Date(all[all.length - 1].date),
				"asc order: first item should be earlier or equal",
			);
		}
		const targetTitle = all[0].title;
		const filtered = resolveTimelineData({
			enable: true,
			categories: [],
			order: "asc",
			disabledTitles: [targetTitle],
		});
		assert.ok(!filtered.some((t) => t.title === targetTitle));
	});

	it("resolveTimelineData sorts correctly by date in desc and asc order", () => {
		const customItems = [
			{ title: "Old", date: "2021.05" },
			{ title: "Recent", date: "2024.10" },
			{ title: "Present", date: "2025.01 - Present" },
			{ title: "Middle", date: "2023.01" },
		];
		const descRes = resolveTimelineData({ order: "desc" }, customItems);
		assert.deepEqual(
			descRes.map((i) => i.title),
			["Present", "Recent", "Middle", "Old"],
		);

		const ascRes = resolveTimelineData({ order: "asc" }, customItems);
		assert.deepEqual(
			ascRes.map((i) => i.title),
			["Old", "Middle", "Recent", "Present"],
		);
	});

	it("resolveDevicesData applies disabledIds correctly", () => {
		const all = resolveDevicesData({ enable: true, categories: [] });
		assert.ok(all.length > 0, "should have at least one device");
		const targetId = all[0].id;
		const filtered = resolveDevicesData({
			enable: true,
			categories: [],
			disabledIds: [targetId],
		});
		assert.ok(!filtered.some((d) => d.id === targetId));
	});
});
