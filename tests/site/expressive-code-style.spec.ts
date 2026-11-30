import { expect, test } from "@playwright/test";

const STANDARD_CODE_POST = "/posts/hexo-添加独立网页/";
const COMPOSITE_CODE_POST = "/posts/测试/";

test.describe("Expressive Code toolbar", () => {
	test("shows real language labels and keeps Bash terminal semantics", async ({
		page,
	}) => {
		await page
			.context()
			.grantPermissions(["clipboard-read", "clipboard-write"]);
		await page.goto(STANDARD_CODE_POST, { waitUntil: "domcontentloaded" });

		const frames = page.locator(".custom-md .expressive-code .frame");
		await expect(frames.first()).toBeVisible();

		const yamlFrame = frames.filter({
			has: page.locator('pre[data-language="yaml"]'),
		}).first();
		const bashFrame = frames.filter({
			has: page.locator('pre[data-language="bash"]'),
		}).first();

		await expect(yamlFrame.locator(".code-language")).toHaveText("YAML");
		await expect(yamlFrame.locator(".code-language")).toBeVisible();
		await expect(yamlFrame.locator(".code-language")).toHaveCSS(
			"text-transform",
			"uppercase",
		);
		await expect(yamlFrame.locator(":scope > .header")).toHaveCSS(
			"display",
			"flex",
		);
		await expect(yamlFrame.locator(":scope > pre")).toHaveCSS(
			"border-top-left-radius",
			"0px",
		);
		expect(
			await yamlFrame
				.locator(":scope > pre")
				.evaluate(
					(element) =>
						Number.parseFloat(
							getComputedStyle(element).borderBottomLeftRadius,
						),
				),
		).toBeGreaterThan(0);

		await expect(bashFrame).toHaveClass(/is-terminal/);
		await expect(bashFrame.locator(".code-language")).toHaveText("Bash");
		await expect(bashFrame.locator(".code-language")).toBeVisible();

		const geometry = await page.evaluate(() => {
			const frames = [...document.querySelectorAll<HTMLElement>(
				".custom-md .expressive-code .frame",
			)];
			const yaml = frames.find((frame) =>
				frame.querySelector('pre[data-language="yaml"]'),
			);
			const bash = frames.find((frame) =>
				frame.querySelector('pre[data-language="bash"]'),
			);
			if (!yaml || !bash) throw new Error("Expected YAML and Bash frames");
			const yamlHeader = yaml.querySelector<HTMLElement>(":scope > .header");
			const bashHeader = bash.querySelector<HTMLElement>(":scope > .header");
			if (!yamlHeader || !bashHeader) throw new Error("Missing code headers");
			const bashLabel = bash.querySelector<HTMLElement>(".code-language");
			return {
				yamlHeaderHeight: yamlHeader.getBoundingClientRect().height,
				bashHeaderHeight: bashHeader.getBoundingClientRect().height,
				yamlHeaderBackground: getComputedStyle(yamlHeader).backgroundColor,
				bashHeaderBackground: getComputedStyle(bashHeader).backgroundColor,
				bashLabelOffset: bashLabel
					? bashLabel.getBoundingClientRect().left -
						bash.getBoundingClientRect().left
					: Number.POSITIVE_INFINITY,
				bashDotOpacity: getComputedStyle(bashHeader, "::before").opacity,
				yamlLabelCount: yaml.querySelectorAll(".code-language").length,
				bashLabelCount: bash.querySelectorAll(".code-language").length,
			};
		});
		expect(geometry.yamlHeaderHeight).toBeCloseTo(
			geometry.bashHeaderHeight,
			0,
		);
		expect(geometry.yamlHeaderBackground).toBe(geometry.bashHeaderBackground);
		expect(geometry.yamlLabelCount).toBe(1);
		expect(geometry.bashLabelCount).toBe(1);
		expect(geometry.bashLabelOffset).toBeLessThan(160);
		expect(geometry.bashDotOpacity).toBe("1");

		const copyButton = page.locator(".custom-md .copy-btn").first();
		await expect(copyButton).toBeVisible();
		await copyButton.click();
		await expect(copyButton).toHaveClass(/success/);

		await page.evaluate(() =>
			document.documentElement.classList.add("dark"),
		);
		await expect
			.poll(() =>
				yamlFrame
					.locator(":scope > .header")
					.evaluate(
						(element) => getComputedStyle(element).backgroundColor,
					),
			)
			.not.toBe(geometry.yamlHeaderBackground);
		await expect(yamlFrame.locator(".code-language")).toBeVisible();

		await page.setViewportSize({ width: 390, height: 844 });
		await expect(bashFrame.locator(".code-language")).toBeVisible();
		await expect
			.poll(() =>
				page.evaluate(
					() => document.documentElement.scrollWidth <= window.innerWidth,
				),
			)
			.toBe(true);

		await page.goto("/posts/普通人如何更好地利用ai/", {
			waitUntil: "domcontentloaded",
		});
		const collapseButton = page
			.locator(".custom-md .collapse-toggle-btn")
			.first();
		await expect(collapseButton).toBeVisible();
		const expanded = await collapseButton.getAttribute("aria-expanded");
		await collapseButton.click();
		await expect(collapseButton).not.toHaveAttribute(
			"aria-expanded",
			expanded ?? "",
		);
	});

	test("keeps code group tabs and code tree behavior intact", async ({
		page,
	}) => {
		await page.goto(COMPOSITE_CODE_POST, { waitUntil: "domcontentloaded" });

		const group = page.locator(".m3-option-group");
		const activeLabels = group.locator(
			".m3-option-group__panel--active .code-language",
		);
		await expect(activeLabels).toHaveCount(1);
		await expect(activeLabels).toHaveText("Text");

		await group.locator(".m3-option-group__tab").nth(1).click();
		await expect(
			group.locator(".m3-option-group__tab").nth(1),
		).toHaveAttribute("aria-selected", "true");
		await expect(activeLabels).toHaveCount(1);
		await expect(activeLabels).toHaveText("Text");

		const tree = page.locator(".m3-code-tree");
		await expect(tree).toBeVisible();
		await expect(
			tree.locator(".m3-code-tree__panel .frame > .header").first(),
		).toBeHidden();
		await expect(
			tree.locator(".m3-code-tree__panel .frame.has-title .title").first(),
		).toHaveText("Button.svelte");

		const files = tree.locator(".m3-code-tree__file-btn");
		await expect(files).toHaveCount(2);
		await files.nth(1).click();
		await expect(files.nth(1)).toHaveClass(/m3-code-tree__file-btn--active/);
		await expect(tree.locator(".m3-code-tree__panel:not(.hidden)")).toHaveCount(
			1,
		);
	});

	test("keeps Mermaid rendering independent from code toolbar changes", async ({
		page,
	}) => {
		await page.goto("/posts/hexo-butterfly-渲染-mermaid/", {
			waitUntil: "domcontentloaded",
		});
		const diagram = page.locator(".markdown-mermaid").first();
		await expect(diagram).toBeVisible();
		await expect(diagram.locator("[data-mermaid-svg]")).toBeVisible({
			timeout: 15_000,
		});
	});
});
