<script lang="ts">
/**
 * 书单卡片（分子）：封面 + 状态 tonal pill + 评分 + 阅读进度。
 * - cover 省略时显示主题色渐变占位（book 水印），补图前不破版；
 * - link 存在时整张封面可点（外链），悬停显示阅读层；否则封面为纯展示块；
 * - reading 状态渲染 ProgressIndicator（linear determinate）+ page/total 文本；
 * - 状态语义色经 inline --book-status-color 注入（BOOK_STATUS_META 的 M3E 角色映射），
 *   避免动态 class 触发 Svelte unused-CSS 剥离（见 rules/pitfalls.md 1.6）。
 */

import Icon from "@components/atoms/display/Icon.svelte";
import Skeleton from "@components/atoms/display/Skeleton.svelte";
import ProgressIndicator from "@components/atoms/feedback/ProgressIndicator.svelte";
import { i18n } from "@i18n/translation";
import { BOOK_STATUS_META } from "@utils/book/status";
import { imageFeedback } from "@utils/image-feedback";
import { reveal } from "@utils/motion";
import { url } from "@utils/url-utils";
import type { BookItem } from "../../data/books";

let {
	book,
	/** stagger 入场延迟 ms（由列表传入：第 i 项 i × step） */
	delay = 0,
}: { book: BookItem; delay?: number } = $props();

const statusMeta = $derived(BOOK_STATUS_META[book.status]);
const isReading = $derived(
	book.status === "reading" && book.progress !== undefined,
);
const progressRatio = $derived(
	book.progress && book.progress.total > 0
		? Math.min(book.progress.page / book.progress.total, 1)
		: 0,
);
const metaLine = $derived(
	[book.year, book.author].filter(Boolean).join(" · "),
);
</script>

<article
	class="book-card"
	data-status={book.status}
	style={`--book-status-color: ${statusMeta.color};`}
	use:reveal={{ delay }}
>
	<!-- 封面内部内容（img/占位 + 阅读层 + 评分）：link/非 link 两分支共享，避免重复维护 -->
	{#snippet coverContent()}
		{#if book.cover}
			<img
				class="book-card__cover-img"
				src={url(book.cover)}
				alt={book.title}
				loading="lazy"
				referrerpolicy="no-referrer"
				use:imageFeedback={book.cover}
			/>
			<span class="book-card__loading" aria-hidden="true">
				<Skeleton width="100%" height="100%" radius="0" />
			</span>
		{/if}
		<span class="book-card__placeholder" aria-hidden="true">
			<Icon icon="material-symbols:menu-book-outline-rounded" />
		</span>
		<span class="book-card__scrim" aria-hidden="true"></span>
		{#if book.link}
			<!-- 可点封面：悬停深色 scrim + 阅读钮 -->
			<span class="book-card__read" aria-hidden="true">
				<Icon icon="material-symbols:menu-book-rounded" />
			</span>
		{/if}
		<span class="book-card__rating">
			<Icon icon="material-symbols:star-rounded" aria-hidden="true" />
			<span>{book.rating}</span>
		</span>
	{/snippet}

	{#if book.link}
		<a
			class="book-card__cover"
			href={book.link}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={`${book.title} ${book.rating}`}
		>
			{#if !book.cover}
				<span class="sr-only">{book.title}</span>
			{/if}
			{@render coverContent()}
		</a>
	{:else}
		<div class="book-card__cover">
			{@render coverContent()}
		</div>
	{/if}

	<div class="book-card__body">
		<div class="book-card__header-row">
			<span class="book-card__status">
				<span class="book-card__status-dot" aria-hidden="true"></span>
				{i18n(statusMeta.key)}
			</span>
		</div>

		<span class="book-card__title" title={book.title}>{book.title}</span>

		{#if isReading && book.progress}
			<div class="book-card__progress">
				<span class="book-card__progress-track">
					<ProgressIndicator
						progress={progressRatio}
						label={`${book.progress.page}/${book.progress.total}`}
					/>
				</span>
				<span class="book-card__progress-text">{book.progress.page}/{book.progress.total}</span>
			</div>
		{/if}

		{#if book.description}
			<p class="book-card__desc">{book.description}</p>
		{/if}

		{#if metaLine}
			<p class="book-card__meta">{metaLine}</p>
		{/if}

		{#if book.categories.length > 0}
			<div class="book-card__categories">
				{#each book.categories as category (category)}
					<span class="book-card__category">#{category}</span>
				{/each}
			</div>
		{/if}
	</div>
</article>

<style lang="stylus">
.book-card
	position: relative
	display: flex
	flex-direction: column
	box-sizing: border-box
	overflow: hidden
	border-radius: var(--shape-corner-l)
	background: var(--card-bg)
	border: 1px solid var(--outline-variant)
	transition:
		border-color var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		box-shadow var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
		transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)
	&:hover
		border-color: var(--outline)
		box-shadow: var(--m3e-elevation-2)
		transform: translateY(-2px)

	/* 2:3 封面：渐变占位同时充当图片加载背景 */
	&__cover
		position: relative
		display: block
		aspect-ratio: 2 / 3
		overflow: hidden
		background: linear-gradient(160deg,
			unquote("color-mix(in oklab, var(--primary) 16%, var(--surface-container-low))"),
			var(--surface-container-high))
		text-decoration: none

	&__cover-img
		display: block
		width: 100%
		height: 100%
		object-fit: cover
		transition: transform var(--m3e-duration-long) var(--m3e-easing-emphasized-decelerate), opacity var(--m3e-duration-short) var(--m3e-easing-standard)
		/* The action owns this runtime attribute; exclude it from CSS pruning. */
		&:global([data-image-state="pending"]), &:global([data-image-state="error"])
			opacity: 0
		.book-card:hover &
			transform: scale(1.05)

	/* 封面顶部/底部渐变暗影（确保评分徽标可读性） */
	&__scrim
		position: absolute
		inset: 0
		pointer-events: none
		background: linear-gradient(180deg, rgba(0, 0, 0, 0.45) 0%, transparent 40%, rgba(0, 0, 0, 0.25) 100%)
		opacity: 0.6
		transition: opacity var(--m3e-duration-medium) var(--m3e-easing-standard)
		.book-card:hover &
			opacity: 0.8

	/* 悬停阅读层：深色 scrim + 圆形阅读钮（仅 link 卡片），hover 淡入放大 */
	&__read
		position: absolute
		inset: 0
		display: flex
		align-items: center
		justify-content: center
		background: unquote("color-mix(in srgb, #000 40%, transparent)")
		opacity: 0
		transition:
			opacity var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate),
			transform var(--m3e-duration-medium) var(--m3e-easing-emphasized-decelerate)
		transform: scale(0.9)
		> :global(svg)
			width: 2.75rem
			height: 2.75rem
			color: #fff
			filter: drop-shadow(0 0.125rem 0.375rem rgba(0, 0, 0, 0.5))
		.book-card:hover &
			opacity: 1
			transform: scale(1)

	/* 占位水印：主题色淡渐变 + book 图标（无封面时） */
	&__placeholder
		position: absolute
		inset: 0
		display: flex
		align-items: center
		justify-content: center
		color: unquote("color-mix(in oklab, var(--on-surface-variant) 40%, transparent)")
		> :global(svg)
			width: 2.5rem
			height: 2.5rem

	&__cover:has(:global(img:not([data-image-state="error"]))) .book-card__placeholder
		display: none

	&__loading
		display: none
		position: absolute
		inset: 0
		pointer-events: none

	&__cover:has(:global(img[data-image-state="pending"])) .book-card__loading
		display: block

	/* 评分 scrim pill：毛玻璃 + star 图标 + 数字 */
	&__rating
		position: absolute
		top: 0.5rem
		right: 0.5rem
		z-index: 2
		display: inline-flex
		align-items: center
		gap: 0.1875rem
		padding: 0.1875rem 0.5rem
		border-radius: var(--shape-corner-full)
		background: unquote("color-mix(in srgb, #000 60%, transparent)")
		backdrop-filter: blur(0.375rem)
		-webkit-backdrop-filter: blur(0.375rem)
		color: #fff
		font: var(--m3e-type-label-small)
		font-weight: 700
		font-variant-numeric: tabular-nums
		border: 1px solid rgba(255, 255, 255, 0.15)
		> :global(svg)
			width: 0.875rem
			height: 0.875rem
			color: #facc15

	&__body
		display: flex
		flex-direction: column
		flex: 1
		min-width: 0
		gap: var(--m3e-space-1)
		padding: var(--m3e-space-3) var(--m3e-space-4) var(--m3e-space-4)

	&__header-row
		display: flex
		align-items: center
		justify-content: space-between
		gap: 0.5rem

	/* 状态 tonal pill：语义色来自 inline --book-status-color */
	&__status
		display: inline-flex
		align-items: center
		align-self: flex-start
		gap: 0.3125rem
		padding: 0.125rem 0.5rem
		border-radius: var(--shape-corner-full)
		background: unquote("color-mix(in oklab, var(--book-status-color) 12%, transparent)")
		color: var(--book-status-color)
		font: var(--m3e-type-label-small)
		font-weight: 600

	&__status-dot
		width: 0.375rem
		height: 0.375rem
		border-radius: var(--shape-corner-full)
		background: currentColor

	&__title
		margin: 0
		color: var(--on-surface)
		font: var(--m3e-type-title-small)
		font-weight: 600
		line-height: 1.3
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden
		transition: color var(--m3e-duration-short) var(--m3e-easing-standard)
		.book-card:hover &
			color: var(--primary)

	&__desc
		margin: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		line-height: 1.4
		display: -webkit-box
		-webkit-line-clamp: 2
		-webkit-box-orient: vertical
		overflow: hidden

	&__progress
		display: flex
		align-items: center
		gap: 0.5rem
		padding: 0.125rem 0

	&__progress-track
		flex: 1
		min-width: 0

	&__progress-text
		flex-shrink: 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
		font-weight: 600
		font-variant-numeric: tabular-nums

	/* 年份 · 作者：沉底，让无进度/无感想的卡片对齐 */
	&__meta
		margin: auto 0 0
		color: var(--on-surface-variant)
		font: var(--m3e-type-body-small)
		white-space: nowrap
		overflow: hidden
		text-overflow: ellipsis

	&__categories
		display: flex
		flex-wrap: wrap
		gap: 0.25rem 0.375rem

	&__category
		color: var(--on-surface-variant)
		font: var(--m3e-type-label-small)
		transition: color var(--m3e-duration-short) var(--m3e-easing-standard)
		&:hover
			color: var(--primary)

:global(html.motion-reduced) .book-card,
:global(html.motion-reduced) .book-card__cover-img,
:global(html.motion-reduced) .book-card__read
	transition: none
	transform: none

@media (prefers-reduced-motion: reduce)
	.book-card,
	.book-card__cover-img,
	.book-card__read
		transition: none
		transform: none
</style>
