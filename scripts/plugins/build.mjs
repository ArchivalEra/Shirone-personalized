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

// 4. Build repo-pages
const repoPagesTs = resolve(pluginsDir, "repo-pages/tsconfig.json");
if (existsSync(repoPagesTs)) {
	execFileSync(tscBin, ["-p", repoPagesTs, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/repo-pages built");
}

// 5. Build mangomesa-hub
const mangomesaHubTs = resolve(pluginsDir, "mangomesa-hub/tsconfig.json");
if (existsSync(mangomesaHubTs)) {
	execFileSync(tscBin, ["-p", mangomesaHubTs, ...tscArgs], { stdio: "inherit" });
	const svelteSrc = resolve(
		pluginsDir,
		"mangomesa-hub/src/components/BahnhofShuttlePill.svelte",
	);
	const svelteDistDir = resolve(pluginsDir, "mangomesa-hub/dist/components");
	if (existsSync(svelteSrc)) {
		mkdirSync(svelteDistDir, { recursive: true });
		copyFileSync(svelteSrc, resolve(svelteDistDir, "BahnhofShuttlePill.svelte"));
	}
	console.log("[plugins:build] ✓ @shirone-plugins/mangomesa-hub built");
}

// 6. Build repo-inventory
const repoInventoryTs = resolve(pluginsDir, "repo-inventory/tsconfig.json");
if (existsSync(repoInventoryTs)) {
	execFileSync(tscBin, ["-p", repoInventoryTs, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/repo-inventory built");
}

// 7. Build mellow-player
const mellowPlayerTs = resolve(pluginsDir, "mellow-player/tsconfig.json");
if (existsSync(mellowPlayerTs)) {
	execFileSync(tscBin, ["-p", mellowPlayerTs, ...tscArgs], { stdio: "inherit" });
	// The surface is a .svelte file: tsc only carries the import specifier
	// through, so the component has to sit next to the compiled runtime.
	const svelteSrc = resolve(
		pluginsDir,
		"mellow-player/src/ui/PlayerSurface.svelte",
	);
	const svelteDistDir = resolve(pluginsDir, "mellow-player/dist/ui");
	if (existsSync(svelteSrc)) {
		mkdirSync(svelteDistDir, { recursive: true });
		copyFileSync(svelteSrc, resolve(svelteDistDir, "PlayerSurface.svelte"));
	}
	console.log("[plugins:build] ✓ @shirone-plugins/mellow-player built");
}

// 8. Build steam-recent
// The section ships as .svelte source (resolved via the package's ./section/*
// export); tsc only has to emit the barrel/config/types the games page imports.
const steamRecentTs = resolve(pluginsDir, "steam-recent/tsconfig.json");
if (existsSync(steamRecentTs)) {
	execFileSync(tscBin, ["-p", steamRecentTs, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/steam-recent built");
}

// 9. Build mixed-feed
const mixedFeedTs = resolve(pluginsDir, "mixed-feed/tsconfig.json");
if (existsSync(mixedFeedTs)) {
	execFileSync(tscBin, ["-p", mixedFeedTs, ...tscArgs], { stdio: "inherit" });
	console.log("[plugins:build] ✓ @shirone-plugins/mixed-feed built");
}

// 8. Bundle the Mellow-Player engine the surface loads on demand.
// Deliberately outside the theme bundle: the theme depends on the module URL,
// not on the player's source. A no-op when the sibling checkout is absent.
const engineScript = resolve(rootDir, "scripts/plugins/vendor-engine.mjs");
if (existsSync(engineScript)) {
	execFileSync(process.execPath, [engineScript], { stdio: "inherit" });
}
