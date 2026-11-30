import assert from "node:assert/strict";
import test from "node:test";
import { resolveLanguageLabel } from "../src/plugins/expressive-code/language-badge.ts";

test("resolves common code block language aliases for toolbar labels", () => {
	assert.equal(resolveLanguageLabel("yaml"), "YAML");
	assert.equal(resolveLanguageLabel("ts"), "TypeScript");
	assert.equal(resolveLanguageLabel("typescript"), "TypeScript");
	assert.equal(resolveLanguageLabel("JS"), "JavaScript");
	assert.equal(resolveLanguageLabel("markdown"), "Markdown");
	assert.equal(resolveLanguageLabel("css"), "CSS");
	assert.equal(resolveLanguageLabel("html"), "HTML");
	assert.equal(resolveLanguageLabel("bash"), "Bash");
	assert.equal(resolveLanguageLabel("shellsession"), "Terminal");
	assert.equal(resolveLanguageLabel("custom-language"), "custom-language");
});
