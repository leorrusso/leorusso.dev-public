import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { find, html } from 'property-information';

const STRIPPED_TAGS = ['script', 'iframe', 'object', 'embed', 'style'];

/**
 * GitHub-style allowlist from rehype-sanitize, plus the attributes Shiki needs
 * for highlighted code (classes, token colors, language data).
 * `<script>`, `<iframe>`, `<object>`, `<embed>`, and `<style>` are removed
 * with their contents. Event-handler attributes are not in the allowlist.
 * `javascript:` and `data:` URLs are rejected by the protocol list.
 */
const blogSchema = buildSchema();
const sanitizeTree = rehypeSanitize(blogSchema);
const sanitizeIntrinsic = rehypeSanitize({ ...blogSchema, ancestors: {} });

const UNSAFE_STYLE =
	/url\s*\(|expression\s*\(|javascript\s*:|data\s*:|@import|binding|behavior\s*:|\\|<|>|\/\*/i;

export const blogSanitizePlugin = {
	name: 'blog-sanitize',
	after(root, ctx) {
		if (!isBlogFile(ctx.fileURL) || ctx.sourceFormat === 'mdx') return;
		const clean = sanitizeTree(toPlain(root));
		scrubStyles(clean);
		ctx.replaceNode(root, clean);
	},
	element: {
		filter: [],
		visit(node, ctx) {
			if (!isBlogFile(ctx.fileURL) || ctx.sourceFormat !== 'mdx') return;
			applyIntrinsic(node, ctx, node.tagName, node.properties || {});
		},
	},
	mdxJsxFlowElement: {
		filter: [],
		visit(node, ctx) {
			if (!isBlogFile(ctx.fileURL)) return;
			visitJsx(node, ctx);
		},
	},
	mdxJsxTextElement: {
		filter: [],
		visit(node, ctx) {
			if (!isBlogFile(ctx.fileURL)) return;
			visitJsx(node, ctx);
		},
	},
};

function buildSchema() {
	const schema = structuredClone(defaultSchema);
	const strip = new Set([...(schema.strip ?? []), ...STRIPPED_TAGS]);
	schema.strip = [...strip];
	schema.tagNames = (schema.tagNames ?? []).filter((tag) => !strip.has(tag));
	schema.attributes = {
		...schema.attributes,
		'*': [...(schema.attributes['*'] ?? []), 'className'],
		pre: ['className', 'style', 'tabIndex', 'data*'],
		span: ['style'],
		code: [...(schema.attributes.code ?? []), 'style', 'data*'],
	};
	return schema;
}

function isBlogFile(fileURL) {
	if (!fileURL) return true;
	const pathname = fileURL.pathname;
	return pathname.includes('/content/blog/') || pathname.includes('/content/blog-pt/');
}

function toPlain(node) {
	if (!node || typeof node !== 'object') return node;
	if (node.type === 'text' || node.type === 'comment' || node.type === 'raw') {
		return { type: node.type, value: node.value ?? '' };
	}
	if (node.type === 'root') {
		return { type: 'root', children: [...(node.children ?? [])].map(toPlain) };
	}
	if (node.type === 'element') {
		return {
			type: 'element',
			tagName: node.tagName,
			properties: normalizeProperties(node.properties),
			children: [...(node.children ?? [])].map(toPlain),
		};
	}
	return { type: 'text', value: '' };
}

function normalizeProperties(props) {
	const out = {};
	if (!props) return out;
	for (const key of Object.keys(props)) {
		const value = props[key];
		if (value == null) continue;
		const info = find(html, key);
		const name = info.property || key;
		if (info.spaceSeparated && typeof value === 'string') {
			const parts = value.split(/\s+/).filter(Boolean);
			if (parts.length) out[name] = parts;
			continue;
		}
		out[name] = value;
	}
	return out;
}

function scrubStyles(node) {
	if (!node || typeof node !== 'object') return;
	if (node.type === 'element' && node.properties && 'style' in node.properties) {
		if (!isSafeStyle(node.properties.style)) delete node.properties.style;
	}
	for (const child of node.children ?? []) scrubStyles(child);
}

function isSafeStyle(value) {
	return typeof value === 'string' && value.trim() !== '' && !UNSAFE_STYLE.test(value);
}

function visitJsx(node, ctx) {
	const name = String(node.name ?? '');
	if (!isIntrinsic(name)) return;
	const properties = {};
	for (const attr of node.attributes ?? []) {
		if (!attr || attr.type !== 'mdxJsxAttribute') continue;
		if (typeof attr.value === 'string' || attr.value == null) {
			properties[attr.name] = attr.value ?? true;
		}
	}
	applyIntrinsic(node, ctx, name, properties, node.attributes ?? []);
}

function isIntrinsic(name) {
	return /^[a-z][a-z0-9-]*$/.test(name);
}

function applyIntrinsic(node, ctx, tagName, properties, originalAttributes) {
	const probe = sanitizeIntrinsic({
		type: 'root',
		children: [
			{
				type: 'element',
				tagName: String(tagName).toLowerCase(),
				properties: normalizeProperties(properties),
				children: [{ type: 'text', value: '\u0000keep' }],
			},
		],
	});
	const element = findElement(probe);
	if (element && element.tagName === String(tagName).toLowerCase()) {
		if (element.properties && !isSafeStyle(element.properties.style)) {
			delete element.properties.style;
		}
		if (node.type === 'element') {
			for (const key of Object.keys(node.properties ?? {})) {
				ctx.setProperty(node, key, undefined);
			}
			for (const [key, value] of Object.entries(element.properties ?? {})) {
				ctx.setProperty(node, key, value);
			}
			return;
		}
		const attributes = propertiesToAttributes(element.properties ?? {}, originalAttributes ?? []);
		ctx.replaceNode(node, { ...node, attributes });
		return;
	}
	if (treeContains(probe, '\u0000keep')) {
		ctx.replaceNode(node, [...(node.children ?? [])]);
		return;
	}
	ctx.removeNode(node);
}

function propertiesToAttributes(properties, originalAttributes) {
	const attributes = [];
	for (const [key, value] of Object.entries(properties)) {
		if (value == null || value === false) continue;
		const info = find(html, key);
		const name = info.attribute || key;
		if (Array.isArray(value)) {
			if (value.length === 0) continue;
			attributes.push({ type: 'mdxJsxAttribute', name, value: value.join(' ') });
		} else if (value === true) {
			attributes.push({ type: 'mdxJsxAttribute', name, value: null });
		} else if (typeof value !== 'object') {
			attributes.push({ type: 'mdxJsxAttribute', name, value: String(value) });
		}
	}
	for (const attr of originalAttributes) {
		if (!attr || attr.type === 'mdxJsxAttribute') continue;
		if (attr.name && /^on/i.test(attr.name)) continue;
		attributes.push(attr);
	}
	return attributes;
}

function findElement(node) {
	if (!node) return undefined;
	if (node.type === 'element') return node;
	for (const child of node.children ?? []) {
		const found = findElement(child);
		if (found) return found;
	}
	return undefined;
}

function treeContains(node, text) {
	if (!node) return false;
	if (node.type === 'text' && node.value === text) return true;
	return (node.children ?? []).some((child) => treeContains(child, text));
}
