<script lang="ts">
import Chips from "@components/atoms/action/Chips.svelte";
import TextField from "@components/atoms/input/TextField.svelte";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import { photoTitle } from "@utils/photo-display";
import type { LibraryPhoto, PhotoCategory } from "@utils/photo-library";
import { url } from "@utils/url-utils";
import { onMount, tick } from "svelte";

let {
	photos = [] as LibraryPhoto[],
	categories = [] as PhotoCategory[],
	title = "",
	subtitle = "",
}: {
	photos?: LibraryPhoto[];
	categories?: PhotoCategory[];
	title?: string;
	subtitle?: string;
} = $props();

const CAROUSEL_SIZE = 4;

let query = $state("");
let category = $state("");
let tag = $state("");
let reducedMotion = $state(false);
let synced = $state(false);

const slotIndexes = $derived(
	Array.from(
		{ length: Math.min(CAROUSEL_SIZE, photos.length) },
		(_, index) => index,
	),
);

/** 每个格子叠两层图片，交替淡入淡出并播放不同的 Ken Burns 缩放。 */
const LAYERS = [0, 1] as const;
const initialPhotos = photos.slice(0, CAROUSEL_SIZE);
let activeLayer = $state<0 | 1>(0);
let layerPhotos = $state<[LibraryPhoto[], LibraryPhoto[]]>([
	initialPhotos,
	initialPhotos,
]);
let layerKeys = $state<[number, number]>([0, 1]);
let nextLayerKey = 2;
let pageChanging = false;
/** 洗牌袋：全量照片随机抽取，同一轮内不重复，抽完再重洗（仅浏览器端）。 */
let bag: LibraryPhoto[] = [];

function shuffle<T>(items: T[]): T[] {
	const result = [...items];
	for (let index = result.length - 1; index > 0; index -= 1) {
		const random = Math.floor(Math.random() * (index + 1));
		[result[index], result[random]] = [result[random], result[index]];
	}
	return result;
}

function drawBatch(currentIds: Set<string>): LibraryPhoto[] {
	const needed = CAROUSEL_SIZE;
	if (bag.length < needed) {
		const reserved = new Set([...currentIds, ...bag.map((photo) => photo.id)]);
		bag = [
			...bag,
			...shuffle(photos.filter((photo) => !reserved.has(photo.id))),
		];
	}
	if (bag.length < needed) {
		bag = [...bag, ...shuffle(photos.filter((photo) => !bag.includes(photo)))];
	}
	if (bag.length < needed) bag = shuffle(photos);
	const batch = bag.splice(0, needed);
	for (const photo of photos) {
		if (batch.length >= needed) break;
		if (!batch.includes(photo)) batch.push(photo);
	}
	return batch;
}

const memoriesCover = $derived(photos[0] ?? null);

const filteredPhotos = $derived.by(() => {
	const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	return photos.filter((photo) => {
		if (category && photo.category !== category) return false;
		if (tag && !photo.tags.includes(tag)) return false;
		if (tokens.length === 0) return true;
		const haystack = [
			photo.title,
			photo.alt,
			photo.location,
			photo.category,
			photo.albumTitle,
			...photo.tags,
		]
			.join(" ")
			.toLowerCase();
		return tokens.every((token) => haystack.includes(token));
	});
});

/** 是否有生效中的筛选条件：有则用结果网格替换默认的轮播/回忆/分类。 */
const isFiltering = $derived(Boolean(query.trim() || category || tag));

function clearFilters() {
	query = "";
	category = "";
	tag = "";
}

const overview = $derived.by(() => {
	const visibleCategories = new Set(
		filteredPhotos.map((photo) => photo.category),
	).size;
	return i18n(I18nKey.albumsOverview)
		.replaceAll("{photos}", String(filteredPhotos.length))
		.replaceAll("{categories}", String(visibleCategories))
		.replaceAll("{subtitle}", "")
		.replace(/[，,]\s*$/, "");
});

type ChipOption = { value: string; label: string; leadingIcon?: string };

const chipOptions = $derived.by<ChipOption[]>(() => {
	const tags = [...new Set(photos.flatMap((photo) => photo.tags))].filter(
		Boolean,
	);
	return [
		{ value: "all", label: i18n(I18nKey.albumsAllPhotos) },
		...categories.map((item) => ({
			value: `city:${item.name}`,
			label: item.name,
			leadingIcon: "material-symbols:location-on-outline-rounded",
		})),
		...tags.map((item) => ({
			value: `tag:${item}`,
			label: item,
			leadingIcon: "material-symbols:sell-outline-rounded",
		})),
	];
});

const selectedChip = $derived(
	tag ? `tag:${tag}` : category ? `city:${category}` : "all",
);

function applyChip(value: string) {
	if (value.startsWith("city:")) {
		const next = value.slice("city:".length);
		category = category === next ? "" : next;
		tag = "";
	} else if (value.startsWith("tag:")) {
		const next = value.slice("tag:".length);
		tag = tag === next ? "" : next;
		category = "";
	} else {
		category = "";
		tag = "";
	}
}

function preloadPhoto(photo: LibraryPhoto): Promise<void> {
	return new Promise((resolve) => {
		const image = new Image();
		image.onload = () => resolve();
		image.onerror = () => resolve();
		image.src = url(photo.src);
		if (image.complete) resolve();
	});
}

async function switchRandom() {
	if (photos.length <= CAROUSEL_SIZE || pageChanging) return;
	pageChanging = true;
	const currentIds = new Set(layerPhotos[activeLayer].map((photo) => photo.id));
	// 从全量照片的洗牌袋里抽下一组四张，整组同时替换。
	const targetPhotos = drawBatch(currentIds);
	if (!reducedMotion) await Promise.all(targetPhotos.map(preloadPhoto));
	const inactive: 0 | 1 = activeLayer === 0 ? 1 : 0;
	const nextPhotos: [LibraryPhoto[], LibraryPhoto[]] =
		inactive === 0
			? [targetPhotos, layerPhotos[1]]
			: [layerPhotos[0], targetPhotos];
	const nextKeys: [number, number] =
		inactive === 0
			? [nextLayerKey, layerKeys[1]]
			: [layerKeys[0], nextLayerKey];
	nextLayerKey += 1;
	layerPhotos = nextPhotos;
	layerKeys = nextKeys;
	if (reducedMotion) {
		activeLayer = inactive;
		pageChanging = false;
		return;
	}
	// 让新图先在隐藏层完成挂载并起跑 Ken Burns，再翻转 opacity 触发 1s 交叉淡化。
	await tick();
	requestAnimationFrame(() => {
		activeLayer = inactive;
		pageChanging = false;
	});
}

$effect(() => {
	if (!synced) return;
	const params = new URLSearchParams();
	if (query.trim()) params.set("q", query.trim());
	if (category) params.set("cat", category);
	if (tag) params.set("tag", tag);
	const search = params.toString();
	history.replaceState(
		history.state,
		"",
		search ? `?${search}` : window.location.pathname,
	);
});

$effect(() => {
	if (reducedMotion || photos.length <= CAROUSEL_SIZE) return;
	const timer = window.setInterval(() => {
		void switchRandom();
	}, 5000);
	return () => window.clearInterval(timer);
});

onMount(() => {
	const params = new URLSearchParams(window.location.search);
	query = params.get("q") ?? "";
	category = params.get("cat") ?? "";
	tag = params.get("tag") ?? "";
	const media = window.matchMedia("(prefers-reduced-motion: reduce)");
	reducedMotion = media.matches;
	const onChange = (event: MediaQueryListEvent) => {
		reducedMotion = event.matches;
	};
	media.addEventListener("change", onChange);
	synced = true;
	if (photos.length > 0) {
		// 进场即打乱全量顺序并抽出首组四张，之后继续从袋中随机抽取。
		bag = shuffle(photos);
		const first = bag.splice(0, CAROUSEL_SIZE);
		if (first.length > 0) {
			layerPhotos = [first, first];
			layerKeys = [nextLayerKey, nextLayerKey + 1];
			nextLayerKey += 2;
		}
	}
	return () => {
		media.removeEventListener("change", onChange);
	};
});
</script>

{#snippet slideCard(slotIndex: number)}
	{@const current = layerPhotos[activeLayer][slotIndex]}
	<a
		class="photo-hub__slide"
		href={current ? url(`/albums/${current.slug}/`) : undefined}
		aria-label={current ? photoTitle(current) : undefined}
	>
		<span class="photo-hub__slide-media">
			{#each LAYERS as layer}
				{@const image = layerPhotos[layer][slotIndex]}
				{#key layerKeys[layer]}
					{#if image}
						<img
							class="photo-hub__slide-img"
							class:is-active={layer === activeLayer}
							class:is-kb-a={layer === 0}
							class:is-kb-b={layer === 1}
							src={url(image.src)}
							alt={image.alt || photoTitle(image)}
							loading={layer === 0 && slotIndex === 0 ? "eager" : "lazy"}
							decoding="async"
							referrerpolicy="no-referrer"
						/>
					{/if}
				{/key}
			{/each}
		</span>
		{#if current}
			<span class="photo-hub__slide-info">
				<span class="photo-hub__slide-title">{photoTitle(current)}</span>
				<span class="photo-hub__slide-meta">
					{current.date ?? i18n(I18nKey.albumsUndated)}{current.location
						? ` · ${current.location}`
						: ""}
				</span>
			</span>
		{/if}
	</a>
{/snippet}

<div class="photo-hub">
	<header class="photo-hub__hero">
		<div class="photo-hub__title-row">
			<span class="photo-hub__hero-icon" aria-hidden="true">
				<Icon icon="material-symbols:photo-library-outline-rounded" />
			</span>
			<h1 class="photo-hub__title">{title}</h1>
		</div>
		{#if subtitle}
			<p class="photo-hub__subtitle">{subtitle}</p>
		{/if}
		<div class="photo-hub__search">
			<TextField
				type="search"
				bind:value={query}
				placeholder={i18n(I18nKey.albumsSearchPlaceholder)}
				label={i18n(I18nKey.search)}
				hideLabel
				variant="outlined"
				class="!rounded-(--shape-corner-l)"
			>
				<Icon slot="leading" icon="material-symbols:search-rounded" aria-hidden="true" />
			</TextField>
		</div>
		{#if chipOptions.length > 1}
			<div class="photo-hub__chips">
				<Chips
					items={chipOptions}
					variant="filter"
					value={selectedChip}
					onchange={applyChip}
				/>
			</div>
		{/if}
		<p class="photo-hub__summary" aria-live="polite">{overview}</p>
	</header>

	{#if isFiltering}
		<section class="photo-hub__results" aria-labelledby="photo-hub-results-title">
			<div class="photo-hub__results-head">
				<h2 class="photo-hub__results-title" id="photo-hub-results-title">
					{i18n(I18nKey.albumsFilterResults)}
				</h2>
				<button type="button" class="photo-hub__clear" onclick={clearFilters}>
					{i18n(I18nKey.clear)}
				</button>
			</div>
			{#if filteredPhotos.length > 0}
				<div class="photo-hub__results-grid">
					{#each filteredPhotos as photo (photo.slug)}
						<a class="photo-hub__result" href={url(`/albums/${photo.slug}/`)}>
							<img
								class="photo-hub__result-img"
								src={url(photo.src)}
								alt={photo.alt || photoTitle(photo)}
								loading="lazy"
								decoding="async"
								referrerpolicy="no-referrer"
							/>
							<span class="photo-hub__result-shade" aria-hidden="true"></span>
							<span class="photo-hub__result-info">
								<span class="photo-hub__result-name">{photoTitle(photo)}</span>
								<span class="photo-hub__result-meta">
									{photo.date ?? i18n(I18nKey.albumsUndated)}{photo.location
										? ` · ${photo.location}`
										: ""}
								</span>
							</span>
						</a>
					{/each}
				</div>
			{:else}
				<div class="photo-hub__empty">
					<Icon icon="material-symbols:photo-library-outline-rounded" aria-hidden="true" />
					<p class="photo-hub__empty-text">{i18n(I18nKey.albumsNoPhotos)}</p>
					<button type="button" class="photo-hub__clear" onclick={clearFilters}>
						{i18n(I18nKey.clear)}
					</button>
				</div>
			{/if}
		</section>
	{:else if photos.length > 0}
		<section
			class="photo-hub__carousel"
			aria-label={i18n(I18nKey.albums)}
		>
			<div class="photo-hub__slides">
				{#each slotIndexes as slotIndex (slotIndex)}
					{@render slideCard(slotIndex)}
				{/each}
			</div>
		</section>

		{#if memoriesCover}
			<a class="photo-hub__memories" href={url("/albums/memories/")}>
				<img
					class="photo-hub__memories-bg"
					src={url(memoriesCover.src)}
					alt=""
					loading="lazy"
					decoding="async"
					referrerpolicy="no-referrer"
				/>
				<span class="photo-hub__memories-overlay" aria-hidden="true"></span>
				<span class="photo-hub__memories-content">
					<span class="photo-hub__memories-label">
						{i18n(I18nKey.albumsMemoriesLabel)}
					</span>
					<span class="photo-hub__memories-title">
						{i18n(I18nKey.albumsMemoriesTitle)}
					</span>
					<span class="photo-hub__memories-desc">
						{i18n(I18nKey.albumsMemoriesBanner)}
					</span>
				</span>
				<span class="photo-hub__memories-enter">
					{i18n(I18nKey.albumsMemoriesEnter)}
					<span aria-hidden="true">→</span>
				</span>
			</a>
		{/if}

		{#if categories.length > 0}
			<section class="photo-hub__section" aria-label={i18n(I18nKey.categories)}>
				<div class="photo-hub__categories">
					{#each categories as item (item.name)}
						<a
							class="photo-hub__category"
							href={url(`/albums/cat/${encodeURIComponent(item.name)}/`)}
						>
							<span class="photo-hub__category-cover">
								<img
									src={url(item.cover)}
									alt=""
									loading="lazy"
									decoding="async"
									referrerpolicy="no-referrer"
								/>
							</span>
							<span class="photo-hub__category-body">
								<span class="photo-hub__category-name">{item.name}</span>
								<span class="photo-hub__category-count">
									{item.count}
									{i18n(I18nKey.albumsPhotos)}
								</span>
							</span>
						</a>
					{/each}
				</div>
			</section>
		{/if}

	{/if}
</div>

<style lang="stylus">
.photo-hub
	display: grid
	gap: 1.5rem
	padding: 2rem 1.5rem
	border-radius: var(--shape-corner-l)
	background: var(--card-bg)
	@media (max-width: 40rem)
		padding: 1.25rem
	&__hero
		display: grid
		gap: 0
		padding-bottom: 1.5rem
		border-bottom: 1px solid var(--outline-variant)
	&__title-row
		display: flex
		align-items: center
		gap: 0.75rem
	&__hero-icon
		display: inline-flex
		flex-shrink: 0
		color: var(--primary)
		> :global(svg)
			width: 2rem
			height: 2rem
	&__title
		margin: 0
		color: var(--on-surface)
		font: var(--m3e-type-headline-medium)
		font-weight: 700
		line-height: 1.2
	&__subtitle
		margin: 0.375rem 0 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-medium)
		line-height: 1.5
	&__carousel
		position: relative
		display: grid
		gap: 0.75rem
	&__slides
		display: grid
		grid-template-columns: repeat(2, minmax(0, 1fr))
		gap: 0.75rem
		@media (min-width: 60rem)
			grid-template-columns: repeat(4, minmax(0, 1fr))
	&__slide
		position: relative
		display: block
		aspect-ratio: 1 / 1
		overflow: hidden
		border-radius: var(--shape-corner-l)
		background: var(--surface-container-high)
		color: #fff
		text-decoration: none
		&:focus-visible
			outline: 2px solid var(--primary)
			outline-offset: 2px
	&__slide-media
		position: absolute
		inset: 0
		display: block
	&__slide-img
		position: absolute
		inset: 0
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		opacity: 0
		transition: opacity 1s ease-in-out
		will-change: opacity, transform
		transform-origin: center center
		&.is-active
			opacity: 1
		&.is-kb-a
			animation: photo-hub-kb-a 5s ease-out forwards
		&.is-kb-b
			animation: photo-hub-kb-b 5s ease-out forwards
	&__slide-info
		position: absolute
		z-index: 1
		inset: auto 0 0 0
		display: grid
		gap: 0.15rem
		padding: 2rem 0.75rem 0.75rem
		background: unquote("linear-gradient(to top, rgb(0 0 0 / 0.72), transparent)")
		text-shadow: 0 1px 2px rgb(0 0 0 / 0.6)
	&__slide-title
		overflow: hidden
		font: var(--m3e-type-title-medium)
		text-overflow: ellipsis
		white-space: nowrap
	&__slide-meta
		overflow: hidden
		color: unquote("rgb(255 255 255 / 0.85)")
		font: var(--m3e-type-body-small)
		text-overflow: ellipsis
		white-space: nowrap
	&__section
		display: grid
		gap: 1rem
		scroll-margin-top: 5rem
	&__memories
		position: relative
		display: flex
		align-items: center
		justify-content: space-between
		gap: 1rem
		min-height: 9rem
		padding: 1.5rem 1.75rem
		overflow: hidden
		border-radius: var(--shape-corner-l)
		color: #fff
		text-decoration: none
		&:hover .photo-hub__memories-bg
			transform: scale(1.03)
		&:focus-visible
			outline: 2px solid var(--primary)
			outline-offset: 2px
		@media (max-width: 40rem)
			flex-direction: column
			align-items: flex-start
			min-height: 10rem
			padding: 1.25rem
	&__memories-bg
		position: absolute
		inset: 0
		width: 100%
		height: 100%
		object-fit: cover
		transition: transform var(--m3e-duration-medium) var(--m3e-easing-standard)
	&__memories-overlay
		position: absolute
		inset: 0
		background: unquote("linear-gradient(90deg, rgb(0 0 0 / 0.68) 0%, rgb(0 0 0 / 0.32) 55%, rgb(0 0 0 / 0.42) 100%)")
	&__memories-content
		position: relative
		z-index: 1
		display: grid
		gap: 0.625rem
		max-width: 70%
		@media (max-width: 40rem)
			max-width: 100%
	&__memories-label
		color: unquote("rgb(255 255 255 / 0.78)")
		font: var(--m3e-type-label-small)
		letter-spacing: 0.16em
		line-height: 1.2
	&__memories-title
		color: #fff
		font: var(--m3e-type-headline-medium)
		font-weight: 500
		line-height: 1.3
	&__memories-desc
		color: unquote("rgb(255 255 255 / 0.82)")
		font: var(--m3e-type-body-medium)
		line-height: 1.6
	&__memories-enter
		position: relative
		z-index: 1
		display: inline-flex
		flex-shrink: 0
		align-items: center
		gap: 0.35rem
		color: unquote("rgb(255 255 255 / 0.88)")
		font: var(--m3e-type-label-large)
		white-space: nowrap
	&__categories
		display: grid
		grid-template-columns: minmax(0, 1fr)
		gap: 1rem
		@media (min-width: 40rem)
			grid-template-columns: repeat(2, minmax(0, 1fr))
		@media (min-width: 64rem)
			grid-template-columns: repeat(3, minmax(0, 1fr))
	&__category
		display: grid
		grid-template-rows: auto auto
		padding: 0
		overflow: hidden
		border: 1px solid var(--outline-variant)
		border-radius: var(--shape-corner-l)
		background: var(--card-bg)
		color: var(--on-surface)
		text-align: left
		cursor: pointer
		transition: border-color var(--m3e-duration-short) var(--m3e-easing-standard), background-color var(--m3e-duration-short) var(--m3e-easing-standard)
		&:hover
			border-color: var(--outline)
			.photo-hub__category-cover img
				transform: scale(1.04)
		&:focus-visible
			outline: 2px solid var(--primary)
			outline-offset: 2px
	&__category-cover
		display: block
		width: 100%
		aspect-ratio: 3 / 2
		overflow: hidden
		background: var(--surface-container-high)
		img
			display: block
			width: 100%
			height: 100%
			object-fit: cover
			transition: transform var(--m3e-duration-medium) var(--m3e-easing-standard)
	&__category-body
		display: flex
		align-items: baseline
		justify-content: space-between
		gap: 0.75rem
		padding: 0.75rem 1rem
	&__category-name
		overflow: hidden
		font: var(--m3e-type-title-medium)
		text-overflow: ellipsis
		white-space: nowrap
	&__category-count
		flex-shrink: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
	&__search
		width: 100%
		max-width: var(--page-search-max-width, 32rem)
		margin-top: 0.875rem
		:global(.m3-text-field)
			width: 100%
	&__chips
		margin-top: 0.75rem
	&__summary
		margin: 0.75rem 0 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
	&__results
		display: grid
		gap: 0.875rem
	&__results-head
		display: flex
		align-items: center
		justify-content: space-between
		gap: 1rem
	&__results-title
		margin: 0
		color: var(--on-surface)
		font: var(--m3e-type-title-large)
	&__clear
		flex-shrink: 0
		padding: 0.35rem 0.85rem
		border: 1px solid var(--outline-variant)
		border-radius: var(--shape-corner-full)
		background: var(--card-bg)
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-large)
		cursor: pointer
		transition: border-color var(--m3e-duration-short) var(--m3e-easing-standard), color var(--m3e-duration-short) var(--m3e-easing-standard)
		&:hover
			border-color: var(--outline)
			color: var(--on-surface)
		&:focus-visible
			outline: 2px solid var(--primary)
			outline-offset: 2px
	&__results-grid
		display: grid
		grid-template-columns: minmax(0, 1fr)
		gap: 1rem
		@media (min-width: 40rem)
			grid-template-columns: repeat(2, minmax(0, 1fr))
		@media (min-width: 64rem)
			grid-template-columns: repeat(3, minmax(0, 1fr))
	&__result
		position: relative
		display: block
		aspect-ratio: 4 / 3
		overflow: hidden
		border-radius: var(--shape-corner-l)
		background: var(--surface-container-high)
		color: #fff
		text-decoration: none
		transition: transform var(--m3e-duration-short) var(--m3e-easing-standard)
		&:hover
			.photo-hub__result-img
				transform: scale(1.04)
		&:focus-visible
			outline: 2px solid var(--primary)
			outline-offset: 2px
	&__result-img
		position: absolute
		inset: 0
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		transition: transform var(--m3e-duration-medium) var(--m3e-easing-standard)
	&__result-shade
		position: absolute
		inset: 0
		background: unquote("linear-gradient(to top, rgb(0 0 0 / 0.62) 0%, rgb(0 0 0 / 0.16) 42%, transparent 68%)")
	&__result-info
		position: absolute
		inset: auto 0 0 0
		z-index: 1
		display: grid
		gap: 0.1rem
		padding: 0.85rem 1rem
		text-shadow: 0 1px 2px rgb(0 0 0 / 0.55)
	&__result-name
		overflow: hidden
		color: #fff
		font: var(--m3e-type-title-medium)
		font-weight: 600
		text-overflow: ellipsis
		white-space: nowrap
	&__result-meta
		overflow: hidden
		color: unquote("rgb(255 255 255 / 0.82)")
		font: var(--m3e-type-body-small)
		text-overflow: ellipsis
		white-space: nowrap
	&__empty
		display: grid
		justify-items: center
		gap: 0.75rem
		padding: 3rem 1rem
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-medium)
		> :global(svg)
			width: 2rem
			height: 2rem
	&__empty-text
		margin: 0
@keyframes photo-hub-kb-a
	0%
		transform: scale(1.02) translate3d(0, 0, 0)
	100%
		transform: scale(1.12) translate3d(-1%, -0.8%, 0)

@keyframes photo-hub-kb-b
	0%
		transform: scale(1.02) translate3d(0, 0, 0)
	100%
		transform: scale(1.12) translate3d(1%, 0.8%, 0)

@media (prefers-reduced-motion: reduce)
	.photo-hub__slide-img,
	.photo-hub__memories-bg,
	.photo-hub__category-cover img,
	.photo-hub__result,
	.photo-hub__result-img,
	.photo-hub__clear
		transition: none
	.photo-hub__slide-img
		animation: none
		transform: scale(1.06)
	.photo-hub__memories:hover .photo-hub__memories-bg,
	.photo-hub__category:hover .photo-hub__category-cover img,
	.photo-hub__result:hover .photo-hub__result-img
		transform: none
</style>
