// 把 Mellow-Player 构建成播放器表面按需加载的引擎模块。
//
// 引擎刻意是一件独立产物：主题只依赖「模块 URL」这个接口，从不依赖对方的源码，
// 对方仓库怎么演进都不会牵扯主题的构建。本脚本从同级 checkout 读取源码，但
// root 指向它、cacheDir 与 outDir 都留在主题内，因此不会在对方仓库里写任何文件。
//
// 对方 checkout 缺席时（例如 CI）本步骤是空操作：astro.config.mjs 只在产物确实
// 存在时才对外声明引擎 URL，所以缺了产物只会让 Matroska 嵌入退回原生 <video>，
// 不会留下一个 404 的引擎地址。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const rootDir = process.cwd();
const engineDir = resolve(
	rootDir,
	process.env.MELLOW_PLAYER_DIR || "../Mellow-Player",
);
const outDir = resolve(rootDir, "public/vendor");
const artifact = resolve(outDir, "mellow-player.js");
const configPath = resolve(rootDir, "node_modules/.vite/mellow-engine.config.mjs");
const cacheDir = resolve(rootDir, "node_modules/.vite/mellow-engine-cache");
const entry = resolve(engineDir, "src/index.ts");

if (!existsSync(entry)) {
	console.log(
		`[plugins:build] Mellow-Player not found at ${engineDir}, skipping engine bundle.`,
	);
	process.exit(0);
}

// 首选对方仓库自带的 vite，缺失时退回主题的 vite：两者都能把 TS 作为库打包。
const vites = [
	resolve(engineDir, "node_modules/.bin/vite"),
	resolve(rootDir, "node_modules/.bin/vite"),
];
const vite = vites.find((candidate) => existsSync(candidate));
if (!vite) {
	console.log(
		"[plugins:build] no vite binary available, skipping engine bundle.",
	);
	process.exit(0);
}

mkdirSync(outDir, { recursive: true });
mkdirSync(resolve(rootDir, "node_modules/.vite"), { recursive: true });
writeFileSync(
	configPath,
	`// 生成于 scripts/plugins/vendor-engine.mjs，请勿手改。
export default {
	root: ${JSON.stringify(engineDir)},
	cacheDir: ${JSON.stringify(cacheDir)},
	logLevel: "warn",
	build: {
		outDir: ${JSON.stringify(outDir)},
		emptyOutDir: false,
		lib: {
			entry: ${JSON.stringify(entry)},
			name: "MellowPlayer",
			formats: ["es"],
			fileName: () => "mellow-player.js",
		},
		minify: false,
	},
};
`,
);

execFileSync(vite, ["build", "--config", configPath], {
	stdio: "inherit",
	cwd: engineDir,
});
console.log(`[plugins:build] ✓ Mellow-Player engine bundled to ${artifact}`);
