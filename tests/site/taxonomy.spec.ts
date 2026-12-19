import { expect, test } from "@playwright/test";

/**
 * 分类/标签索引页锁定。
 * 分类索引页已并入归档页（/categories/ → /archive/），分类筛选由归档卡片顶部
 * 的单行胶囊栏承载；标签索引页 /tags/ 仍为纯 SSR 直出。
 * 断言尽量数据驱动，不把内容仓的语言与分类/标签名写死。
 */

test.describe("标签索引页 /tags/", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/tags/");
	});

	test("渲染页头与全部标签 chip（名称 + 计数徽标 + 归档过滤链接）", async ({
		page,
	}) => {
		await expect(page.locator(".page-header__title")).toHaveText(/标签|Tags/);
		// 页头装饰图标：SSR 直出（astro-icon 构建期内联，非空）
		await expect(page.locator(".page-header__icon svg")).toHaveCount(1);
		await expect(
			page.locator(".page-header__icon svg path").first(),
		).toBeVisible();
		const chips = page.locator(".tag-index__chip");
		expect(await chips.count()).toBeGreaterThan(0);
		const firstChip = chips.first();
		await expect(firstChip).toBeVisible();
		expect(
			(await firstChip.locator(".tag-index__count").innerText()).trim(),
		).toMatch(/^\d+$/);
		await expect(firstChip).toHaveAttribute("href", /\/archive\/\?tag=/);
		await expect(
			page.locator('widget-layout[data-id="categories"]'),
		).toBeHidden();
		await expect(page.locator('widget-layout[data-id="tags"]')).toBeHidden();
		await expect(page.locator(".expand-btn")).toHaveCount(0);
	});

	test("标签 chip 可跳转到归档页对应过滤", async ({ page }) => {
		const firstChip = page.locator(".tag-index__chip").first();
		const href = await firstChip.getAttribute("href");
		expect(href).toBeTruthy();
		await firstChip.click();
		await expect(page).toHaveURL(
			new RegExp(`[?&]tag=${encodeURIComponent(href!.split("tag=")[1])}`),
		);
	});
});

test.describe("侧栏分类与标签入口", () => {
	test("标签超过展示上限时只显示预览和一个完整索引入口", async ({ page }) => {
		await page.goto("/");
		const tagsWidget = page.locator('widget-layout[data-id="tags"]');
		await expect(tagsWidget.locator(".m3-blog-taglist .m3-chip")).toHaveCount(
			6,
		);
		await expect(tagsWidget.locator(".expand-btn")).toHaveCount(0);
		const indexLink = tagsWidget.locator('.widget-index-link a[href="/tags/"]');
		await expect(indexLink).toHaveCount(1);
		await expect(indexLink).toHaveText(/查看全部标签|View all tags/);
		await expect(indexLink).toHaveCSS("justify-content", "center");
		const [widgetBox, linkBox] = await Promise.all([
			tagsWidget.boundingBox(),
			indexLink.boundingBox(),
		]);
		if (!widgetBox || !linkBox) {
			throw new Error("Expected the tag widget and index link to be visible");
		}
		expect(
			Math.abs(
				widgetBox.x + widgetBox.width / 2 - (linkBox.x + linkBox.width / 2),
			),
		).toBeLessThanOrEqual(1);
	});
});

test.describe("分类索引并入归档", () => {
	test("/categories/ 重定向到 /archive/", async ({ page }) => {
		await page.goto("/categories/");
		await expect(page).toHaveURL(/\/archive\/$/);
		await expect(page.locator(".archive-panel")).toBeVisible();
	});

	test("顶部独立分类栏已从所有页面移除", async ({ page }) => {
		const paths = [
			"/",
			"/archive/",
			"/tags/",
			"/posts/guide/",
			"/compass/",
			"/projects/",
			"/moments/",
			"/albums/",
			"/series/",
			"/friends/",
			"/about/",
		];
		for (const path of paths) {
			await page.goto(path, { waitUntil: "domcontentloaded" });
			await expect(page.locator("#category-bar-region")).toHaveCount(0);
			await expect(page.locator("#category-bar")).toHaveCount(0);
		}
	});
});
