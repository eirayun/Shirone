/**
 * 书单数据接入层：纯本地数据源。
 *
 * 页面只依赖 getBookList(): Promise<BookItem[]> —— 数据来自 src/data/books.ts 手写数据，
 * 零外部依赖、零网络、零构建脚本负担。
 */
import { booksConfig, resolveBooksOptions } from "../config/booksConfig.ts";
import { type BookItem, bookData } from "../data/books.ts";
import type { ResolvedBooksOptions } from "../types/booksConfig.ts";
import { BOOK_STATUS_META } from "./book/status.ts";

export { BOOK_STATUS_META };

/**
 * 获取书单渲染列表
 * @param customOptions 可选的覆盖配置（用于测试或指定运行时选项）
 */
export async function getBookList(
	customOptions?: ResolvedBooksOptions,
): Promise<BookItem[]> {
	const options = customOptions ?? resolveBooksOptions(booksConfig);

	if (!options.enable) {
		return [];
	}

	return bookData;
}
