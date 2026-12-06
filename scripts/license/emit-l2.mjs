import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(process.cwd());
const DIST_DIR = resolve(ROOT, process.env.L2_OUT_DIR ?? "dist");

function readJson(path) {
	return JSON.parse(readFileSync(path, "utf8"));
}

function resolveCommitSha() {
	const fromEnv = (process.env.GITHUB_SHA ?? "").trim();
	if (/^[0-9a-f]{40}$/i.test(fromEnv)) return fromEnv.toLowerCase();
	const out = execFileSync("git", ["-C", ROOT, "rev-parse", "HEAD"], {
		encoding: "utf8",
	}).trim();
	if (!/^[0-9a-f]{40}$/i.test(out)) {
		throw new Error(`Expected 40-hex commit SHA, got: ${out}`);
	}
	return out.toLowerCase();
}

const pkg = readJson(join(ROOT, "package.json"));
const shironesPkgPath = join(ROOT, "node_modules/shirones/package.json");
const shironesVersion = existsSync(shironesPkgPath)
	? readJson(shironesPkgPath).version
	: String(pkg.dependencies?.shirones ?? "0.1.7");

const sha = resolveCommitSha();
const shortSha = sha.slice(0, 8);
const repoUrl = "https://github.com/ArchivalEra/Shirone-personalized";

mkdirSync(DIST_DIR, { recursive: true });
copyFileSync(join(ROOT, "LICENSE"), join(DIST_DIR, "LICENSE"));
copyFileSync(
	join(ROOT, "public/THIRD_PARTY_LICENSES.txt"),
	join(DIST_DIR, "THIRD_PARTY_LICENSES.txt"),
);

const manifest = {
	schema: "l2.1",
	name: String(pkg.name || "shirone-personalized"),
	version: `${String(pkg.version || "2.0.5").trim()}+${shortSha}`,
	copyright: "Copyright (c) 2026 ArchivalEra",
	license: "MPL-2.0",
	licenseUrl: "https://spdx.org/licenses/MPL-2.0.html",
	localLicense: "LICENSE",
	source: `${repoUrl}/tree/${sha}`,
	components: {
		shirones: {
			name: "shirones",
			version: String(shironesVersion),
			kind: "code",
			license: "MIT",
			licenseUrl: "https://spdx.org/licenses/MIT.html",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright: "Copyright (c) 2024 saicaca",
		},
		"my-shirone-plugins": {
			name: "My-Shirone-Plugins",
			kind: "code",
			license: "MIT",
			licenseUrl: "https://spdx.org/licenses/MIT.html",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright: "Copyright (c) 2026 ArchivalEra",
		},
		"font-outfit": {
			name: "Outfit",
			kind: "font",
			license: "OFL-1.1",
			licenseUrl: "https://spdx.org/licenses/OFL-1.1.html",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright:
				"Copyright 2021 The Outfit Project Authors (https://github.com/Outfitio/Outfit-Fonts)",
		},
		"font-jetbrains-mono": {
			name: "JetBrains Mono",
			kind: "font",
			license: "OFL-1.1",
			licenseUrl: "https://spdx.org/licenses/OFL-1.1.html",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright:
				"Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)",
		},
		"font-yozai-medium": {
			name: "Yozai Medium",
			kind: "font",
			license: "OFL-1.1",
			licenseUrl: "https://spdx.org/licenses/OFL-1.1.html",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright:
				"Copyright 2021-2024 The Yozai Font Project Authors (https://github.com/lxgw/yozai-font)",
		},
		"icons-fa7-brands": {
			name: "@iconify-json/fa7-brands",
			kind: "data",
			license: "CC-BY-4.0",
			licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright:
				"Font Awesome Free Icons — Copyright (c) Fonticons, Inc. (https://fontawesome.com/)",
		},
		"icons-fa7-solid": {
			name: "@iconify-json/fa7-solid",
			kind: "data",
			license: "CC-BY-4.0",
			licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
			localLicense: "THIRD_PARTY_LICENSES.txt",
			copyright:
				"Font Awesome Free Icons — Copyright (c) Fonticons, Inc. (https://fontawesome.com/)",
		},
	},
};

writeFileSync(
	join(DIST_DIR, "licenses.json"),
	`${JSON.stringify(manifest, null, 2)}\n`,
	"utf8",
);
console.log(
	`[license:emit] Wrote ${join(DIST_DIR, "licenses.json")} (schema=${manifest.schema}, license=${manifest.license}, sha=${shortSha})`,
);
