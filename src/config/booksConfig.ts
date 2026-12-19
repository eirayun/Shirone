import type { BooksConfig, ResolvedBooksOptions } from "../types/booksConfig.ts";
import { withUserConfig } from "../utils/config-overlay.ts";

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Shirone 书单页面配置
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * 纯本地数据源：直接使用 `src/data/books.ts`，零网络、零构建脚本负担。
 * 常用配置场景：
 *   ```ts
 *   source: { kind: "local" }
 *   ```
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const booksConfig: BooksConfig = withUserConfig("books", {
	/** 是否启用读书页；false 时导航入口同步隐藏，访问 /books/ 跳转 404 */
	enable: true,
	title: "$t:books",
	description: "$t:booksBanner",
	/** 页面每页条数（正整数），默认 12；省略或无效值回退 12。 */
	pageSize: 12,
});

/**
 * 校验并解析 Books 配置，返回只读的标准选项
 */
export function resolveBooksOptions(config: BooksConfig): ResolvedBooksOptions {
	const enable = Boolean(config.enable);

	const pageSize =
		typeof config.pageSize === "number" &&
		Number.isFinite(config.pageSize) &&
		config.pageSize > 0
			? Math.floor(config.pageSize)
			: 12;

	return Object.freeze({
		enable,
		pageSize,
	});
}

export const resolvedBooksOptions: ResolvedBooksOptions =
	resolveBooksOptions(booksConfig);
