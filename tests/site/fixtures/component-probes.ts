import { mount, tick } from "svelte";
import Icon from "../../../src/components/atoms/display/Icon.svelte";
import BookCard from "../../../src/components/molecules/BookCard.svelte";
import CalendarView from "../../../src/components/molecules/CalendarView.svelte";
import ListPagination from "../../../src/components/molecules/ListPagination.svelte";
import { siteConfig } from "../../../src/config/siteConfig.ts";
import type { BookItem } from "../../../src/data/books.ts";

export function mountIconProbe(target: HTMLElement, dataIcon?: string) {
	const props = {
		icon: "material-symbols:tag-rounded",
		...(dataIcon === undefined ? {} : { "data-icon": dataIcon }),
	};
	return mount(Icon, { target, props: props as never });
}

export function mountBookCardProbe(target: HTMLElement) {
	const book: BookItem = {
		title: "Accessible book title",
		link: "https://example.invalid/book",
		status: "finished",
		rating: 8.5,
		year: "2026",
		categories: [],
	};
	return mount(BookCard, { target, props: { book } });
}

export function mountCalendarProbe(target: HTMLElement, locale: string) {
	return mount(CalendarView, {
		target,
		props: {
			locale,
			startOfWeek: "mon",
			postsByDate: {},
			activeMonths: [],
			backTodayLabel: "Back to today",
			prevMonthLabel: "Previous month",
			nextMonthLabel: "Next month",
		},
	});
}

export async function mountPaginationProbe(target: HTMLElement) {
	const previousLang = siteConfig.lang;
	try {
		siteConfig.lang = "zh_CN";
		const component = mount(ListPagination, {
			target,
			props: { currentPage: 2, totalPages: 8, onpagechange: () => {} },
		});
		await tick();
		await tick();
		return component;
	} finally {
		siteConfig.lang = previousLang;
	}
}
