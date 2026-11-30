import { definePlugin } from "@expressive-code/core";
import type { Element, ElementContent } from "hast";

const LANGUAGE_LABELS: Record<string, string> = {
	ansi: "Terminal",
	bash: "Bash",
	css: "CSS",
	html: "HTML",
	javascript: "JavaScript",
	js: "JavaScript",
	jsx: "JSX",
	json: "JSON",
	markdown: "Markdown",
	md: "Markdown",
	plaintext: "Text",
	pug: "Pug",
	py: "Python",
	sh: "Shell",
	shell: "Shell",
	shellsession: "Terminal",
	svelte: "Svelte",
	terminal: "Terminal",
	text: "Text",
	ts: "TypeScript",
	tsx: "TSX",
	typescript: "TypeScript",
	yaml: "YAML",
	yml: "YAML",
	zsh: "Zsh",
};

function hasClass(node: Element, className: string): boolean {
	const value = node.properties?.className;
	return Array.isArray(value) && value.includes(className);
}

function findFrame(node: Element): Element | null {
	if (node.tagName === "figure" && hasClass(node, "frame")) return node;
	for (const child of node.children ?? []) {
		if (child.type !== "element") continue;
		const match = findFrame(child);
		if (match) return match;
	}
	return null;
}

function findHeader(frame: Element): Element | null {
	for (const child of frame.children ?? []) {
		if (child.type === "element" && hasClass(child, "header")) return child;
	}
	return null;
}

function findPreLanguage(frame: Element): string {
	for (const child of frame.children ?? []) {
		if (child.type !== "element" || child.tagName !== "pre") continue;
		const value = child.properties?.dataLanguage;
		if (typeof value === "string") return value;
	}
	return "";
}

export function resolveLanguageLabel(language: string): string {
	const normalized = language.trim().toLowerCase();
	return LANGUAGE_LABELS[normalized] ?? language.trim();
}

export function pluginLanguageBadge(): ReturnType<typeof definePlugin> {
	return definePlugin({
		name: "Language Badge",
		hooks: {
			postprocessRenderedBlock: (context) => {
				const frame = findFrame(context.renderData.blockAst);
				const header = frame ? findHeader(frame) : null;
				const language =
					context.codeBlock.language?.trim() ||
					(frame ? findPreLanguage(frame) : "");
				if (!header || !language) return;

				header.children ??= [];
				const alreadyInjected = header.children.some(
					(child) =>
						child.type === "element" && hasClass(child, "code-language"),
				);
				if (alreadyInjected) return;

				const label: Element = {
					type: "element",
					tagName: "span",
					properties: { className: ["code-language"] },
					children: [{ type: "text", value: resolveLanguageLabel(language) }],
				};
				header.children.unshift(label as ElementContent);
			},
		},
	});
}
