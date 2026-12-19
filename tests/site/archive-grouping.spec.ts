import { expect, test } from "@playwright/test";

/**
 * 归档页年份时间轴（分组切换 SegmentedButton 已移除，固定按年份分组）：
 * - 年份倒序，组头篇数等于组内条目数；
 * - 分类胶囊筛选后，年份分组、篇数与空年份隐藏同步更新；
 * - 组折叠交互沿用 ArchiveList 原子原有实现。
 */
test.describe("archive year timeline", () => {
	test.use({ viewport: { width: 1280, height: 900 } });

	async function openArchive(
		page: import("@playwright/test").Page,
		path = "/archive/",
	) {
		await page.goto(path, { waitUntil: "networkidle" });
		await page.waitForTimeout(600);
	}

	async function expectCountsMatchEntries(
		page: import("@playwright/test").Page,
	) {
		const matches = await page
			.locator(".m3-blog-archive__group")
			.evaluateAll((groups) =>
				groups.map((group) => {
					const match = group
						.querySelector(".m3-blog-archive__count")
						?.textContent?.match(/\d+/);
					return {
						count: match ? Number.parseInt(match[0], 10) : null,
						entries: group.querySelectorAll(".m3-blog-archive__item").length,
					};
				}),
			);
		expect(matches.length).toBeGreaterThan(0);
		for (const { count, entries } of matches) expect(count).toBe(entries);
	}

	test("renders years newest first with accurate counts", async ({ page }) => {
		await openArchive(page);
		const years = await page
			.locator(".m3-blog-archive__group-title")
			.allTextContents();
		expect(years.length).toBeGreaterThan(0);
		const numeric = years.map((year) => Number(year.trim()));
		expect(numeric.every((value) => Number.isFinite(value))).toBe(true);
		expect(numeric).toEqual([...numeric].sort((a, b) => b - a));
		await expectCountsMatchEntries(page);
	});

	test("URL filter hides empty years and updates counts", async ({ page }) => {
		await page.goto("/archive/", { waitUntil: "networkidle" });
		const category = (
			await page.locator(".archive-panel__pill-label").nth(1).innerText()
		).trim();
		const expected = Number(
			(await page.locator(".archive-panel__pill-count").nth(1).innerText()).trim(),
		);

		await openArchive(page, `/archive/?category=${encodeURIComponent(category)}`);
		await expect(page.locator(".m3-blog-archive__item")).toHaveCount(expected);
		await expectCountsMatchEntries(page);
		const years = await page
			.locator(".m3-blog-archive__group-title")
			.allTextContents();
		expect(years.length).toBeGreaterThan(0);
	});

	test("year groups stay collapsible", async ({ page }) => {
		await openArchive(page);
		const header = page.locator(".m3-blog-archive__header").first();
		await expect(header).toHaveAttribute("aria-expanded", "true");
		await header.click();
		await expect(header).toHaveAttribute("aria-expanded", "false");
		await header.click();
		await expect(header).toHaveAttribute("aria-expanded", "true");
	});
});
