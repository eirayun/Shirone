import { expect, test } from "@playwright/test";

const STYLE_POST_PATH = "/posts/普通人如何更好地利用ai/";

test("Markdown quotes and dividers follow the compact Butterfly-inspired style", async ({
	page,
}) => {
	await page.goto(STYLE_POST_PATH, { waitUntil: "domcontentloaded" });

	const quote = page.locator(".custom-md blockquote").first();
	await expect(quote).toBeVisible();
	await expect(quote).toHaveCSS("border-left-width", "4px");
	await expect(quote).toHaveCSS("font-style", "normal");
	expect(
		await quote.evaluate((element) => getComputedStyle(element).backgroundColor),
	).not.toBe("rgba(0, 0, 0, 0)");

	const divider = page.locator(".custom-md hr").first();
	await expect(divider).toHaveCSS("border-top-style", "dashed");
	await expect(divider).toHaveCSS("border-top-width", "2px");
	expect(
		await divider.evaluate(
			(element) => getComputedStyle(element, "::before").content,
		),
	).toBe("none");
});
