/**
 * 书单收藏数据（本地数据源）。
 * 用于读书页：src/pages/books.astro → organisms/BookSection → molecules/BookCard。
 *
 * 添加条目：在 bookData 中追加一项即可，状态筛选 chips 与计数自动生成。
 * - cover 省略时卡片显示主题色渐变占位（补图前不破版）；
 * - link 省略时封面不可点；rating 为 0-10 个人评分；
 * - progress 是结构化阅读进度（当前页 / 总页数，未知时可选省略），reading 状态在卡片上渲染进度条。
 */

/** 阅读状态（读书五态） */
export type BookStatus =
	| "reading"
	| "finished"
	| "wantToRead"
	| "paused"
	| "abandoned";

export interface BookItem {
	title: string;
	/** 封面图地址（相对 /public 或绝对 URL）；省略 = 渐变占位 */
	cover?: string;
	/** 条目外链（豆瓣/书店等）；省略则封面不可点 */
	link?: string;
	status: BookStatus;
	/** 个人评分 0-10 */
	rating: number;
	/** 阅读进度：当前页 / 总页数（未知时可选省略） */
	progress?: { page: number; total: number };
	/** 一句话感想 */
	description?: string;
	/** 出版年份（展示用） */
	year: string;
	/** 作者 */
	author?: string;
	/** 分类标签 */
	categories: string[];
	/** 阅读时间段（年-月） */
	period?: { start: string; end: string };
}

export const bookData: BookItem[] = [
	{
		title: "人类简史",
		cover: "https://img.eirayun.top/2026/12/1797694691.png",
		link: "https://book.douban.com/subject/25985021/",
		status: "finished",
		rating: 9.1,
		progress: { page: 440, total: 440 },
		description: "从认知革命到人工智能，重新审视人类的历史",
		year: "2014",
		author: "尤瓦尔·赫拉利",
		categories: ["历史", "社科"],
		period: { start: "2025-03", end: "2025-05" },
	},
	{
		title: "置身事内",
		cover: "https://img.eirayun.top/2026/12/1797694740.png",
		link: "https://book.douban.com/subject/35546622/",
		status: "reading",
		rating: 9.1,
		progress: { page: 210, total: 360 },
		description: "中国政府与经济发展",
		year: "2021",
		author: "兰小欢",
		categories: ["经济", "政治"],
		period: { start: "2025-09", end: "2025-11" },
	},
	{
		title: "小狗钱钱",
		cover: "https://img.eirayun.top/2026/12/1797694856.png",
		link: "https://book.douban.com/subject/35295592/",
		status: "wantToRead",
		rating: 9.2,
		description: "理财启蒙，给孩子的第一本理财书",
		year: "2021",
		author: "博多·舍费尔",
		categories: ["理财", "成长"],
	},
	{
		title: "平凡的世界",
		cover: "https://img.eirayun.top/2026/12/1797694900.png",
		link: "https://book.douban.com/subject/1084165/",
		status: "finished",
		rating: 9.0,
		progress: { page: 1251, total: 1251 },
		description: "全景式展现中国当代城乡社会生活的长篇小说",
		year: "1986",
		author: "路遥",
		categories: ["文学", "小说"],
		period: { start: "2024-01", end: "2024-03" },
	},

];
