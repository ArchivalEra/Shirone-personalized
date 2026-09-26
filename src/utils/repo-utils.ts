/**
 * 仓库链接解析工具。
 *
 * 单独成文件而不是留在 `feature-data.ts`：后者静态 import 了全站 `data/*`，
 * 而项目页的交互岛也需要取仓库名——若直接从那里取，整站数据会被拖进客户端 bundle。
 */

/** 从 repository URL 取出仓库名；非 github.com 或缺名时返回 null。 */
export function repoNameFromRepository(repository?: string): string | null {
	if (!repository) return null;
	try {
		const parsed = new URL(repository);
		if (parsed.hostname.toLowerCase() !== "github.com") return null;
		const name = parsed.pathname
			.replace(/^\/+|\/+$/g, "")
			.split("/")[1]
			?.replace(/\.git$/i, "");
		return name || null;
	} catch {
		return null;
	}
}
