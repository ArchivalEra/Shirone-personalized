import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";

const rootDir = process.cwd();
const pluginsDir = resolve(rootDir, "../My-Shirone-Plugins/plugins");
const tscBin = resolve(rootDir, "node_modules/.bin/tsc");
const typeRootsDir = resolve(rootDir, "node_modules/@types");
const tscArgs = existsSync(typeRootsDir) ? ["--typeRoots", typeRootsDir] : [];

if (!existsSync(pluginsDir)) {
	console.log(
		"[plugins:build] ../My-Shirone-Plugins not found, skipping plugin build.",
	);
	process.exit(0);
}

console.log("[plugins:build] Building workspace plugins from:", pluginsDir);

// 1. Build strip-first-h1
const stripH1Ts = resolve(pluginsDir, "strip-first-h1/tsconfig.json");
if (existsSync(stripH1Ts)) {
	execFileSync(tscBin, ["-p", stripH1Ts, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/strip-first-h1 built");
}

// 2. Build what-im-doing
const widTs = resolve(pluginsDir, "what-im-doing/tsconfig.json");
if (existsSync(widTs)) {
	execFileSync(tscBin, ["-p", widTs, ...tscArgs], { stdio: "inherit" });
	const svelteSrc = resolve(
		pluginsDir,
		"what-im-doing/src/components/WhatImDoingCapsule.svelte",
	);
	const svelteDistDir = resolve(pluginsDir, "what-im-doing/dist/components");
	mkdirSync(svelteDistDir, { recursive: true });
	copyFileSync(svelteSrc, resolve(svelteDistDir, "WhatImDoingCapsule.svelte"));
	console.log("[plugins:build] ✓ @shirone-plugins/what-im-doing built");
}

// 3. Build dynamic-svg
const dynamicSvgTs = resolve(pluginsDir, "dynamic-svg/tsconfig.json");
if (existsSync(dynamicSvgTs)) {
	execFileSync(tscBin, ["-p", dynamicSvgTs, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/dynamic-svg built");
}
