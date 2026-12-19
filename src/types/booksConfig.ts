import type { BookItem } from "../data/books.ts";
import type { PageMeta } from "./pageMeta.ts";

/**
 * 书单页面消费的主数据源：纯本地手写数据（`src/data/books.ts`）。
 * 不依赖任何外部同步服务，零网络、零构建脚本负担。
 */

/**
 * 书单模块全局配置契约
 */
export interface BooksConfig extends PageMeta {
	/** 页面每页条数；省略或无效值回退 12。 */
	pageSize?: number;
	/**
	 * 是否启用读书页面。关闭后隐藏导航入口并将 /books/ 重定向到 404。
	 */
	enable: boolean;
}

/**
 * 经解析与校验后的最终安全 Books 运行时选项
 */
export interface ResolvedBooksOptions {
	/** 页面是否启用 */
	enable: boolean;
	/** 页面每页条数（正整数） */
	pageSize: number;
}

export type { BookItem };
