<script lang="ts">
/**
 * 归档面板：顶部单行分类胶囊筛选 + 细分隔线 + 年份时间轴（组折叠见 ArchiveList 原子）。
 * 分类筛选是前端即时筛选：点击胶囊只更新本地状态并用 history.replaceState 同步
 * ?category=，不触发页面刷新；初始化时读取 URL 参数（含 SSR 直出 initialCategory），
 * 让高亮与文章列表在首屏就一致。年份栏篇数与空年份分组均由筛选后的数据派生。
 * ?tag= / ?uncategorized 仍作为无 UI 的定向浏览参数保留（侧栏标签入口依赖）。
 */
import ArchiveList, {
	type ArchiveGroup,
	type ArchiveItem,
} from "@components/atoms/blog/ArchiveList.svelte";
import Card from "@components/atoms/display/Card.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { formatCalendarDate } from "@utils/content-date";
import { getPostUrlBySlug } from "@utils/url-utils";
import { onMount } from "svelte";

interface Post {
	slug: string;
	url?: string;
	data: {
		title: string;
		tags: string[];
		category: string | null;
		published: Date;
	};
}

interface CategoryPill {
	name: string;
	count: number;
}

let {
	sortedPosts = [] as Post[],
	initialCategory = "",
}: { sortedPosts?: Post[]; initialCategory?: string } = $props();

/** 当前分类，空串表示「全部」 */
let category = $state(initialCategory);
let tag = $state("");
let uncategorized = $state(false);

function effectiveCategory(post: Post) {
	return post.data.category?.trim() || i18n(I18nKey.uncategorized);
}

/** 胶囊数据：从文章列表派生分类与计数，名称按字母序，与归档分组同一套回退链 */
const categories = $derived.by((): CategoryPill[] => {
	const counts = new Map<string, number>();
	for (const post of sortedPosts) {
		const name = effectiveCategory(post);
		counts.set(name, (counts.get(name) ?? 0) + 1);
	}
	return [...counts.entries()]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
});

const totalCount = $derived(sortedPosts.length);

function syncFromUrl() {
	const params = new URLSearchParams(window.location.search);
	category = params.get("category") || "";
	tag = params.get("tag") || "";
	uncategorized = params.has("uncategorized");
}

function selectCategory(name: string) {
	category = name;
	const next = new URL(window.location.href);
	if (name) next.searchParams.set("category", name);
	else next.searchParams.delete("category");
	const search = next.searchParams.toString();
	history.replaceState(
		history.state,
		"",
		`${next.pathname}${search ? `?${search}` : ""}${next.hash}`,
	);
}

/** 筛选后的文章；年份分组、篇数、空年份隐藏全部由它派生 */
const filtered = $derived(
	sortedPosts.filter((post) => {
		if (uncategorized && post.data.category) return false;
		if (category && effectiveCategory(post) !== category) return false;
		if (tag && !post.data.tags.includes(tag)) return false;
		return true;
	}),
);

function formatDate(date: Date) {
	return formatCalendarDate(date).slice(5);
}

function toItem(post: Post): ArchiveItem {
	return {
		title: post.data.title,
		href: post.url ?? getPostUrlBySlug(post.slug),
		date: formatDate(post.data.published),
		category: post.data.category ?? undefined,
		tags: post.data.tags,
	};
}

function countLabel(count: number) {
	return `${count} ${i18n(count === 1 ? I18nKey.postCount : I18nKey.postsCount)}`;
}

/** 固定按年份分组：组内保持时间倒序，组间年份倒序 */
const groups = $derived.by((): ArchiveGroup[] => {
	if (filtered.length === 0) return [];
	const buckets = new Map<string, ArchiveItem[]>();
	for (const post of filtered) {
		const key = formatCalendarDate(post.data.published).slice(0, 4);
		const list = buckets.get(key);
		const item = toItem(post);
		if (list) list.push(item);
		else buckets.set(key, [item]);
	}
	return [...buckets.entries()]
		.map(([id, items]) => ({ id, title: id, items }))
		.sort((a, b) => Number(b.title) - Number(a.title));
});

onMount(() => {
	syncFromUrl();
	window.addEventListener("popstate", syncFromUrl);
	return () => window.removeEventListener("popstate", syncFromUrl);
});
</script>

<Card color="var(--card-bg)" radius="l" class="archive-panel px-8 py-6">
	<div
		class="archive-panel__filters"
		role="group"
		aria-label={i18n(I18nKey.categories)}
	>
		<div class="archive-panel__filter-list">
			<button
				type="button"
				class="archive-panel__pill m3-state-layer"
				class:archive-panel__pill--selected={category === ""}
				aria-pressed={category === ""}
				onclick={() => selectCategory("")}
			>
				<span class="archive-panel__pill-label">{i18n(I18nKey.archiveAll)}</span>
				<span class="archive-panel__pill-count">{totalCount}</span>
			</button>
			{#each categories as cat (cat.name)}
				<button
					type="button"
					class="archive-panel__pill m3-state-layer"
					class:archive-panel__pill--selected={category === cat.name}
					aria-pressed={category === cat.name}
					onclick={() => selectCategory(cat.name)}
				>
					<span class="archive-panel__pill-label">{cat.name}</span>
					<span class="archive-panel__pill-count">{cat.count}</span>
				</button>
			{/each}
		</div>
	</div>
	{#if groups.length > 0}
		<ArchiveList
			{groups}
			{countLabel}
		/>
	{:else}
		<div class="archive-panel__empty">
			<span>{i18n(I18nKey.noData)}</span>
		</div>
	{/if}
</Card>

<style lang="stylus">
@import "../../styles/breakpoints.styl"

:global(.archive-panel)
	@media (max-width: bp-sm - 1px)
		padding: 1rem

/* 单行胶囊筛选 + 下方细分隔线 */
:global(.archive-panel__filters)
	min-width: 0
	padding-bottom: var(--m3e-space-3)
	margin-bottom: var(--m3e-space-5)
	border-bottom: 1px solid var(--outline-variant)

:global(.archive-panel__filter-list)
	display: flex
	align-items: center
	gap: var(--m3e-space-2)
	min-width: 0
	overflow-x: auto
	scrollbar-width: none
	&::-webkit-scrollbar
		display: none

:global(.archive-panel__pill)
	flex-shrink: 0
	display: inline-flex
	align-items: center
	gap: 0.375rem
	min-height: 2rem
	padding: 0 0.5rem 0 0.875rem
	border: none
	border-radius: var(--shape-corner-full)
	background: var(--surface-container)
	color: var(--on-surface-variant)
	font: var(--m3e-type-label-large)
	cursor: pointer
	white-space: nowrap
	--m3e-state-color: var(--on-surface)
	transition:
		background-color var(--m3e-duration-short) var(--m3e-easing-standard),
		color var(--m3e-duration-short) var(--m3e-easing-standard)
	&:hover
		background: unquote("color-mix(in oklab, var(--on-surface) 8%, transparent)")

:global(.archive-panel__pill--selected)
	background: var(--primary)
	color: var(--on-primary)
	--m3e-state-color: var(--on-primary)
	&:hover
		background: var(--primary)

:global(.archive-panel__pill-label)
	white-space: nowrap

:global(.archive-panel__pill-count)
	display: inline-flex
	align-items: center
	justify-content: center
	min-width: 1.375rem
	height: 1.375rem
	padding: 0 0.35rem
	border-radius: var(--shape-corner-s)
	background: var(--btn-regular-bg-active)
	color: var(--on-surface-variant)
	font: var(--m3e-type-label-small)
	font-weight: 600
	font-variant-numeric: tabular-nums

/* 选中态数量徽章：白底深色字小圆角标签 */
:global(.archive-panel__pill--selected .archive-panel__pill-count)
	background: var(--on-primary)
	color: var(--primary)

:global(.archive-panel__empty)
	display: flex
	align-items: center
	justify-content: center
	min-height: 11rem
	color: var(--on-surface-variant)
	font: var(--m3e-type-body-large)

@media (max-width: bp-sm - 1px)
	:global(.archive-panel__filters)
		padding-bottom: 0.75rem
		margin-bottom: 1rem
</style>
