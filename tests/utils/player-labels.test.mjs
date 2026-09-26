import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

/**
 * The one invariant nothing else can check: the theme's label bridge and the
 * player plugin's required label set must name the same keys.
 *
 * `src/i18n/player-labels.ts` cannot import the plugin's type — `src/i18n/`
 * ships into npm-mode projects, where `@shirone-plugins/*` does not exist
 * (docs/packaging-contract.md), so the shape is declared locally and only the
 * compiler is watching it. This test is the other half of that agreement, and
 * it skips when the plugin has not been built.
 */
const REPO = new URL("../../", import.meta.url);
const labelsPath = fileURLToPath(new URL("src/i18n/player-labels.ts", REPO));
const pluginEntry = fileURLToPath(
	new URL("node_modules/@shirone-plugins/mellow-player/dist/index.js", REPO),
);

const pluginBuilt = existsSync(pluginEntry);
const skip = pluginBuilt
	? false
	: "build the sibling plugin first: node scripts/plugins/build.mjs";

/** Keys the bridge actually wires up, read from source without importing it. */
function declaredLabelKeys() {
	const source = readFileSync(labelsPath, "utf8");
	return [...source.matchAll(/^\t([A-Za-z]+): i18n\(I18nKey\.player/gm)].map(
		([, key]) => key,
	);
}

test(
	"the player label bridge wires up exactly the keys the plugin requires",
	{ skip },
	async () => {
		const { PLAYER_LABEL_KEYS } = await import(pluginEntry);
		const declared = declaredLabelKeys();

		assert.ok(declared.length > 0, "no labels found in the bridge");
		assert.deepEqual(
			[...declared].sort(),
			[...PLAYER_LABEL_KEYS].sort(),
			"the bridge and the plugin disagree about the label set",
		);
	},
);

test("every bridged label resolves to a non-empty string in all locales", async () => {
	const source = readFileSync(labelsPath, "utf8");
	const i18nKeysUsed = [
		...source.matchAll(/I18nKey\.(player[A-Za-z]+)/g),
	].map(([, key]) => key);
	assert.equal(new Set(i18nKeysUsed).size, i18nKeysUsed.length);

	const i18nKeySource = readFileSync(
		fileURLToPath(new URL("src/i18n/i18nKey.ts", REPO)),
		"utf8",
	);
	for (const key of i18nKeysUsed) {
		assert.match(
			i18nKeySource,
			new RegExp(`^\\t${key} = "${key}",$`, "m"),
			`${key} is not declared in src/i18n/i18nKey.ts`,
		);
	}

	// The locale modules are typed by `Translation`, so a missing key is a
	// type error; a blank value is not, and a blank accessible name is worse
	// than a missing enhancement.
	const localeDir = fileURLToPath(new URL("src/i18n/languages/", REPO));
	for (const locale of [
		"en",
		"es",
		"id",
		"ja",
		"ko",
		"th",
		"tr",
		"vi",
		"zh_CN",
		"zh_TW",
	]) {
		const localeSource = readFileSync(`${localeDir}${locale}.ts`, "utf8");
		for (const key of i18nKeysUsed) {
			const entry = new RegExp(`\\[Key\\.${key}\\]:\\s*"([^"]*)"`).exec(
				localeSource,
			);
			assert.ok(entry, `${locale} is missing ${key}`);
			assert.ok(entry[1].trim().length > 0, `${locale} leaves ${key} blank`);
		}
	}
});
