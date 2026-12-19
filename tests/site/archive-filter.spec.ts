import { expect, test } from "@playwright/test";

/**
 * 归档页分类胶囊筛选（分类索引页已并入 /archive/）：
 * - 顶部单行胶囊：全部 [总数] + 各分类 [计数]，下方细分隔线；
 * - 点击即时筛选 + history.replaceState 同步 ?category=（全部时清除）；
 * - 初始化读取 ?category= 并高亮、过滤；年份篇数与空年份分组由数据派生；
 * - 无分组切换、无面包屑、无标签行、无筛选状态提示/重置按钮。
 */
test.describe("archive category pills", () => {
	test("renders a single pill row with counts and a divider", async ({
		page,
	}) => {
		await page.goto("/archive/");
		const pills = page.locator(".archive-panel__pill");
		expect(await pills.count()).toBeGreaterThan(1);
		expect(
			(await pills.first().locator(".archive-panel__pill-count").innerText()).trim(),
		).toMatch(/^\d+$/);
		await expect(pills.first()).toHaveAttribute("aria-pressed", "true");
		await expect(
			page.locator(".archive-panel__pill--selected"),
		).toHaveCount(1);
		// 每行只有一条筛选栏，且带细分隔线
		await expect(page.locator(".archive-panel__filters")).toHaveCount(1);
		await expect(page.locator(".archive-panel__filters")).toHaveCSS(
			"border-bottom-width",
			"1px",
		);
		// 明确不要的内容
		await expect(page.getByRole("group", { name: "Group archive by" })).toHaveCount(0);
		await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toHaveCount(0);
		await expect(page.locator(".archive-panel__crumb")).toHaveCount(0);
		await expect(page.locator(".archive-panel__filters")).not.toContainText(
			/Reset|reset|筛选出/,
		);
	});

	test("clicking a pill filters instantly and syncs the URL", async ({
		page,
	}) => {
		await page.goto("/archive/", { waitUntil: "networkidle" });
		const pills = page.locator(".archive-panel__pill");
		const target = pills.nth(1);
		const name = (await target.locator(".archive-panel__pill-label").innerText()).trim();
		const badge = Number(
			(await target.locator(".archive-panel__pill-count").innerText()).trim(),
		);

		await target.click();
		await expect(page).toHaveURL(
			new RegExp(`[?&]category=${encodeURIComponent(name)}(&|$)`),
		);
		await expect(target).toHaveClass(/archive-panel__pill--selected/);
		await expect(pills.first()).toHaveAttribute("aria-pressed", "false");
		await expect(page.locator(".m3-blog-archive__item")).toHaveCount(badge);

		// 年份栏篇数等于实际条目数，且空年份分组被隐藏
		const groupCount = await page.locator(".m3-blog-archive__group").count();
		expect(groupCount).toBeGreaterThan(0);
		const countsMatch = await page.locator(".m3-blog-archive__group").evaluateAll(
			(groups) =>
				groups.every((group) => {
					const label = group.querySelector(".m3-blog-archive__count");
					const match = label?.textContent?.match(/\d+/);
					return (
						match !== null &&
						match !== undefined &&
						Number.parseInt(match[0], 10) ===
							group.querySelectorAll(".m3-blog-archive__item").length
					);
				}),
		);
		expect(countsMatch).toBe(true);

		// 「全部」清除参数并恢复全量
		await pills.first().click();
		await expect(page).not.toHaveURL(/category=/);
		await expect(pills.first()).toHaveClass(/archive-panel__pill--selected/);
	});

	test("initializes from ?category= before hydration", async ({
		request,
		page,
	}) => {
		// 取归档页实际存在的第一个分类，避免把内容仓的分类名写死在测试里
		await page.goto("/archive/");
		const category = (
			await page
				.locator(".archive-panel__pill-label")
				.nth(1)
				.innerText()
		).trim();
		const expected = Number(
			(
				await page
					.locator(".archive-panel__pill-count")
					.nth(1)
					.innerText()
			).trim(),
		);

		const response = await request.get(
			`/archive/?category=${encodeURIComponent(category)}`,
		);
		expect(response.ok()).toBe(true);
		const html = await response.text();
		expect(html).toContain("archive-panel");
		expect(html).toContain("m3-blog-archive__group");
		expect(html).toContain("archive-panel__pill--selected");

		await page.goto(`/archive/?category=${encodeURIComponent(category)}`);
		await expect(
			page.locator(".archive-panel__pill--selected .archive-panel__pill-label"),
		).toHaveText(category);
		await expect(page.locator(".m3-blog-archive__item")).toHaveCount(expected);
	});

	test("archive card top aligns with sidebar cards", async ({ page }) => {
		await page.goto("/archive/");
		const tops = await page.evaluate(() => {
			const grid = document.getElementById("main-grid");
			if (!grid) return [];
			return [...grid.children]
				.map((column) => column.querySelector(".m3-card"))
				.filter((card): card is Element => card !== null)
				.map((card) => card.getBoundingClientRect().top);
		});
		expect(tops.length).toBeGreaterThanOrEqual(2);
		expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2);
	});

	test("keeps mobile insets inside the archive card", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto("/archive/");
		const panel = page.locator(".archive-panel");
		const filters = page.locator(".archive-panel__filters");
		const padding = await panel.evaluate((element) => {
			const style = getComputedStyle(element);
			return {
				left: Number.parseFloat(style.paddingLeft),
				right: Number.parseFloat(style.paddingRight),
			};
		});
		expect(padding.left).toBeGreaterThanOrEqual(12);
		expect(padding.right).toBeGreaterThanOrEqual(12);
		const [panelBox, filtersBox] = await Promise.all([
			panel.boundingBox(),
			filters.boundingBox(),
		]);
		expect(panelBox).not.toBeNull();
		expect(filtersBox).not.toBeNull();
		expect(filtersBox!.x).toBeGreaterThanOrEqual(panelBox!.x + padding.left);
		expect(filtersBox!.x + filtersBox!.width).toBeLessThanOrEqual(
			panelBox!.x + panelBox!.width - padding.right,
		);
	});
});
