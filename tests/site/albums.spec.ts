import { expect, type Page, test } from "@playwright/test";

/**
 * Album photos may live on a remote image host. Answer them with a local SVG
 * so layout assertions do not depend on an external host being reachable.
 */
async function mockRemoteAlbumImages(page: Page) {
	await page.route("https://img.eirayun.top/**", (route) =>
		route.fulfill({
			contentType: "image/svg+xml",
			body: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#8a8a8a"/></svg>`,
		}),
	);
}

test.beforeEach(async ({ page }) => {
	await mockRemoteAlbumImages(page);
});

test.describe("相册聚合页", () => {
	test("展示标题、搜索标签、轮播、回忆横幅与分类卡片", async ({ page }) => {
		await page.goto("/albums/", { waitUntil: "domcontentloaded" });

		await expect(
			page.getByRole("heading", { name: "相册", level: 1 }),
		).toBeVisible();
		await expect(page.locator(".photo-hub__summary")).toHaveText(
			/\d+ 张照片，\d+ 个分类/,
		);
		await expect(page.locator(".photo-hub__chips button").first()).toHaveText(
			"全部照片",
		);
		await expect(page.locator(".photo-hub__slide")).toHaveCount(4);
		await expect(page.locator(".photo-hub__memories")).toBeVisible();
		await expect(page.locator(".photo-hub__memories")).toHaveAttribute(
			"href",
			/\/albums\/memories\/$/,
		);
		const category = page.locator(".photo-hub__category").first();
		await expect(category).toBeVisible();
		await expect(category).toHaveAttribute("href", /\/albums\/cat\/.+\/$/);

		// 底部“全部照片”照片墙与旧的专辑卡片入口均已移除。
		await expect(page.locator(".photo-hub__card")).toHaveCount(0);
		await expect(page.locator("#photo-hub-wall")).toHaveCount(0);
		await expect(page.locator(".album-card")).toHaveCount(0);
	});

	test("搜索与标签筛选展示匹配照片并同步到 URL", async ({ page }) => {
		await page.goto("/albums/", { waitUntil: "domcontentloaded" });
		const summary = page.locator(".photo-hub__summary");
		const initial = await summary.textContent();
		await expect(page.locator(".photo-hub__carousel")).toBeVisible();
		await expect(page.locator(".photo-hub__results")).toHaveCount(0);

		const input = page.locator(".photo-hub__search input");
		// 无匹配：隐藏默认内容，显示空状态。
		await input.fill("绝对不存在的关键词");
		await expect(summary).toHaveText("0 张照片，0 个分类");
		await expect(page).toHaveURL(/q=/);
		await expect(page.locator(".photo-hub__carousel")).toHaveCount(0);
		await expect(page.locator(".photo-hub__empty")).toBeVisible();
		await expect(page.locator(".photo-hub__result")).toHaveCount(0);

		// 清除筛选后恢复默认聚合视图。
		await page.locator(".photo-hub__empty .photo-hub__clear").click();
		await expect(page.locator(".photo-hub__results")).toHaveCount(0);
		await expect(page.locator(".photo-hub__carousel")).toBeVisible();
		await expect(summary).toHaveText(initial ?? "");

		// 搜索地点：显示匹配的结果照片卡片。
		await input.fill("郑州");
		await expect(page.locator(".photo-hub__results-grid")).toBeVisible();
		expect(await page.locator(".photo-hub__result").count()).toBeGreaterThan(0);
		await expect(page.locator(".photo-hub__result").first()).toHaveAttribute(
			"href",
			/\/albums\/\d{8}-[0-9a-f]{6}\/$/,
		);
		await input.fill("");

		// 多关键词（空格分隔）按同时满足匹配。
		await input.fill("郑州 旅游");
		await expect(page.locator(".photo-hub__results-grid")).toBeVisible();
		expect(await page.locator(".photo-hub__result").count()).toBeGreaterThan(0);
		await input.fill("");

		// 标签筛选：结果显示在页面内，chip 选中并同步 URL。
		const tagChip = page
			.locator(".photo-hub__chips")
			.getByRole("button", { name: "旅游" });
		await tagChip.click();
		await expect(page).toHaveURL(/tag=/);
		await expect(tagChip).toHaveAttribute("aria-pressed", "true");
		await expect(page.locator(".photo-hub__results-grid")).toBeVisible();
		expect(await page.locator(".photo-hub__result").count()).toBeGreaterThan(0);
	});

	test("携带筛选参数的链接可直接恢复结果视图", async ({ page }) => {
		await page.goto(`/albums/?tag=${encodeURIComponent("旅游")}`, {
			waitUntil: "domcontentloaded",
		});
		await expect(page.locator(".photo-hub__results-grid")).toBeVisible();
		expect(await page.locator(".photo-hub__result").count()).toBeGreaterThan(0);
		await expect(
			page.locator(".photo-hub__chips").getByRole("button", { name: "旅游" }),
		).toHaveAttribute("aria-pressed", "true");
	});

	test("回忆横幅进入时间轴页并可按年份浏览全部照片", async ({ page }) => {
		await page.goto("/albums/", { waitUntil: "domcontentloaded" });
		await page.locator(".photo-hub__memories").click();

		await expect(page).toHaveURL(/\/albums\/memories\/$/);
		await expect(
			page.getByRole("heading", { name: "回忆", level: 1 }),
		).toBeVisible();
		// Hero：返回胶囊、统计标签、三张叠图与水印。
		await expect(page.locator(".photo-memories__hero")).toBeVisible();
		await expect(page.locator(".photo-memories__back")).toBeVisible();
		await expect(page.locator(".photo-memories__stat")).toHaveCount(3);
		await expect(page.locator(".photo-memories__stack-card")).toHaveCount(3);
		await expect(page.locator(".photo-memories__watermark")).toHaveText(
			"MEMORIES",
		);

		const cards = page.locator(".photo-memories__card");
		await expect(cards.first()).toBeVisible();
		await expect(page.locator(".photo-memories__year").first()).toBeVisible();
		// 同一天的照片归在同一个日期节点下：日期节点数少于照片数，且至少有一天包含多张照片。
		const dayCount = await page.locator(".photo-memories__day").count();
		const cardCount = await cards.count();
		expect(dayCount).toBeGreaterThan(0);
		expect(cardCount).toBeGreaterThan(dayCount);
		const perDay = await page
			.locator(".photo-memories__day")
			.evaluateAll((nodes) =>
				nodes.map(
					(node) => node.querySelectorAll(".photo-memories__card").length,
				),
			);
		expect(Math.max(...perDay)).toBeGreaterThan(1);
		await expect(page.locator(".photo-memories__dot").first()).toBeVisible();
		await expect(page.locator(".photo-memories__badge").first()).toBeVisible();

		// 单行最多 4 张：超过时第 4 张为 +N 展开入口，点击后在下一行展开其余照片。
		const firstDay = page.locator(".photo-memories__day").first();
		const totalInDay =
			(await firstDay.locator(".photo-memories__card").count()) +
			(await firstDay.locator(".photo-memories__more-trigger").count());
		if (totalInDay > 4) {
			const trigger = firstDay.locator(".photo-memories__more-trigger");
			const extra = firstDay.locator(".photo-memories__photos-extra");
			const expandPill = firstDay.locator(".photo-memories__more-expand");
			const collapsePill = firstDay.locator(".photo-memories__more-collapse");
			await expect(trigger).toBeVisible();
			await expect(trigger.locator(".photo-memories__card-name")).toBeVisible();
			await expect(
				trigger.locator(".photo-memories__card-name"),
			).not.toHaveText("");
			await expect(expandPill).toBeVisible();
			await expect(expandPill).toContainText(`+${totalInDay - 4}`);
			await expect(collapsePill).toBeHidden();
			await expect(
				firstDay.locator(".photo-memories__card:visible"),
			).toHaveCount(3);
			await expect(extra.locator(".photo-memories__card:visible")).toHaveCount(
				0,
			);
			await trigger.click();
			await expect(extra.locator(".photo-memories__card:visible")).toHaveCount(
				totalInDay - 4,
			);
			// 展开后第 4 张原图直接显示，右上角切换为“− 收起”小胶囊。
			await expect(expandPill).toBeHidden();
			await expect(collapsePill).toBeVisible();
			// 等待展开过渡结束后再测量位置。
			await page.waitForTimeout(450);
			// 展开后仍保持每行 4 张。
			const gridCols = await firstDay
				.locator(".photo-memories__extra-inner")
				.evaluate(
					(node) =>
						getComputedStyle(node).gridTemplateColumns.split(" ").length,
				);
			expect(gridCols).toBe(4);
			// 展开的照片排在下一行，位于第 4 张下方。
			const triggerBox = await trigger.boundingBox();
			const firstExtraBox = await extra
				.locator(".photo-memories__card")
				.first()
				.boundingBox();
			expect(triggerBox).not.toBeNull();
			expect(firstExtraBox).not.toBeNull();
			expect(firstExtraBox?.y ?? 0).toBeGreaterThan(
				(triggerBox?.y ?? 0) + (triggerBox?.height ?? 0) - 1,
			);
			// 再次点击可收起并恢复展开胶囊。
			await trigger.click();
			await expect(extra.locator(".photo-memories__card:visible")).toHaveCount(
				0,
			);
			await expect(expandPill).toBeVisible();
			await expect(collapsePill).toBeHidden();
		}
		await firstDay.locator(".photo-memories__card").first().click();
		await expect(page).toHaveURL(/\/albums\/\d{8}-[0-9a-f]{6}\/$/);
	});

	test("手机版时间轴照片保留行列间距", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/albums/memories/", { waitUntil: "domcontentloaded" });
		const result = await page
			.locator(".photo-memories__photos")
			.evaluateAll((grids) => {
				for (const grid of grids) {
					const tiles = [
						...grid.querySelectorAll(
							":scope > .photo-memories__card, :scope > .photo-memories__more-trigger",
						),
					].map((node) => {
						const rect = node.getBoundingClientRect();
						return {
							x: rect.x,
							y: rect.y,
							h: rect.height,
							right: rect.right,
							bottom: rect.bottom,
						};
					});
					if (tiles.length < 2) continue;
					const nextRow = tiles.find((tile) => tile.y > tiles[0].y + 1);
					if (!nextRow) continue;
					const sameRow = tiles.filter(
						(tile) => Math.abs(tile.y - tiles[0].y) < 1,
					);
					return {
						sameRow: sameRow.length,
						rowGap: nextRow.y - tiles[0].bottom,
						colGap: sameRow.length > 1 ? sameRow[1].x - sameRow[0].right : null,
					};
				}
				return null;
			});
		expect(result).not.toBeNull();
		// 手机端每行 2 张，行列间距均为 0.875rem（约 14px）。
		expect(result?.sameRow).toBe(2);
		expect(result?.rowGap ?? 0).toBeGreaterThanOrEqual(12);
		if (result?.colGap !== null)
			expect(result?.colGap ?? 0).toBeGreaterThanOrEqual(12);
	});

	test("点击分类卡进入分类照片页并可打开单张详情", async ({ page }) => {
		await page.goto("/albums/", { waitUntil: "domcontentloaded" });
		const category = page.locator(".photo-hub__category").first();
		await category.click();

		await expect(page).toHaveURL(/\/albums\/cat\/.+\/$/);
		await expect(page.locator(".photo-category__title")).toBeVisible();
		await expect(page.locator(".photo-category__title")).not.toContainText(
			"相册 |",
		);
		await expect(page.locator(".photo-category__back")).toBeVisible();
		const cards = page.locator(".photo-category__card");
		const total = await cards.count();
		expect(total).toBeGreaterThan(0);
		// 统一大小：所有照片卡片宽高一致。
		const sizes = await cards.evaluateAll((nodes) =>
			nodes.slice(0, 4).map((node) => {
				const rect = node.getBoundingClientRect();
				return [Math.round(rect.width), Math.round(rect.height)];
			}),
		);
		for (const size of sizes) expect(size).toEqual(sizes[0]);
		await cards.first().click();

		await expect(page).toHaveURL(/\/albums\/\d{8}-[0-9a-f]{6}\/$/);
		await expect(page.locator(".photo-detail__title")).toBeVisible();
		await expect(page.locator(".photo-detail__frame img")).toBeVisible();
		await expect(page.locator(".photo-detail__back")).toBeVisible();
		const navLinks = await page.locator(".photo-detail__nav-link").count();
		expect(navLinks).toBeGreaterThanOrEqual(1);

		// JSON-LD lives in the head slot; verify it on a direct document load.
		await page.goto(page.url(), { waitUntil: "domcontentloaded" });
		const ldText = await page
			.locator('script[type="application/ld+json"]')
			.evaluateAll((nodes) =>
				nodes.map((node) => node.textContent ?? "").join("\n"),
			);
		expect(ldText).toContain('"@type":"Photograph"');

		// “返回相册”回到未筛选的相册聚合页。
		await expect(page.locator(".photo-detail__back")).toHaveAttribute(
			"href",
			/\/albums\/$/,
		);
		await page.locator(".photo-detail__back").click();
		await expect(page).toHaveURL(/\/albums\/$/);
		await expect(page.locator(".photo-hub__results")).toHaveCount(0);
		await expect(page.locator(".photo-hub__carousel")).toBeVisible();
	});
});
