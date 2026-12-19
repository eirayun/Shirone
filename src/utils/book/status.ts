import type { BookStatus } from "../../data/books.ts";
import I18nKey from "../../i18n/i18nKey.ts";

/** 状态呈现元数据：筛选 chip 的 i18n 键 / 前置图标 / M3E 语义色（tonal pill 用） */
export const BOOK_STATUS_META: Record<
	BookStatus,
	{ key: I18nKey; icon: string; color: string }
> = {
	reading: {
		key: I18nKey.bookStatusReading,
		icon: "material-symbols:menu-book-rounded",
		color: "var(--primary)",
	},
	finished: {
		key: I18nKey.bookStatusFinished,
		icon: "material-symbols:check-rounded",
		color: "var(--tertiary)",
	},
	wantToRead: {
		key: I18nKey.bookStatusWantToRead,
		icon: "material-symbols:bookmark-outline-rounded",
		color: "var(--secondary)",
	},
	paused: {
		key: I18nKey.bookStatusPaused,
		icon: "material-symbols:pause-rounded",
		color: "var(--on-surface-variant)",
	},
	abandoned: {
		key: I18nKey.bookStatusAbandoned,
		icon: "material-symbols:close-rounded",
		color: "var(--error)",
	},
};
