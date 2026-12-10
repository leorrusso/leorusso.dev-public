import { readdir } from 'node:fs/promises';
import path from 'node:path';

const blogPtDir = path.resolve('src/content/blog-pt');

/** True when at least one Portuguese post exists. Avoids querying an empty collection. */
export async function blogPtHasEntries() {
	try {
		const names = await readdir(blogPtDir);
		return names.some((name) => name.endsWith('.md') || name.endsWith('.mdx'));
	} catch (error) {
		if (error && error.code === 'ENOENT') return false;
		throw error;
	}
}

/** Filename slug used in `/blog/<slug>/` and `/pt/blog/<slug>/`. */
export function routeSlug(idOrFilename) {
	const base = String(idOrFilename ?? '').split(/[/\\]/).pop() ?? '';
	return base.replace(/\.(mdx|md)$/i, '').trim().toLowerCase();
}

/**
 * English slug a Portuguese post points at.
 * `translationOf` wins; otherwise the filenames are the pair.
 */
export function ptTranslationKey(data, idOrFilename) {
	if (data && typeof data.translationOf === 'string' && data.translationOf.trim()) {
		return data.translationOf.trim().toLowerCase();
	}
	return routeSlug(idOrFilename);
}

/** Non-empty hero path, or undefined when the field is missing or blank. */
export function usableHero(value) {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	return trimmed || undefined;
}
