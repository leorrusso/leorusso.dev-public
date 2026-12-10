import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { ptTranslationKey, routeSlug as fileSlug, usableHero } from '../src/lib/blog-pair.mjs';

const COLLECTIONS = [
	{ dir: 'src/content/blog', lang: 'en' },
	{ dir: 'src/content/blog-pt', lang: 'pt' },
];
const RAW_TAG = /<\s*\/?\s*(script|iframe|object|embed|style)\b/gi;
const ON_ATTR = /(?:^|[\s"'`<>/])(on[a-z][a-z0-9]*)\s*=/gi;

const STOP = new Set(
	'a an the of to and in for on with from by as at or into over its it is are be this that those these your you we our their them just got here yet why what how most than then so if not no nor but about after before between out up down all any can will too very own same other such only also when while where who whom which'.split(
		' ',
	),
);

const failures = [];

const posts = [];

for (const collection of COLLECTIONS) {
	const loaded = await loadCollection(collection.dir, collection.lang);
	posts.push(...loaded);
}

const enBySlug = new Map();
for (const post of posts) {
	if (post.lang !== 'en') continue;
	enBySlug.set(fileSlug(post.name), post);
}

for (const post of posts) {
	const sharedHero =
		post.lang === 'pt' && !usableHero(post.data.heroImage)
			? usableHero(enBySlug.get(ptTranslationKey(post.data, post.name))?.data.heroImage)
			: undefined;
	for (const issue of frontmatterIssues(post.data, { lang: post.lang, sharedHero })) {
		failures.push(`${post.rel}: ${issue}`);
	}
	if (post.lang === 'pt') {
		for (const issue of translationIssues(post, enBySlug)) {
			failures.push(`${post.rel}: ${issue}`);
		}
	}
}

// Same slug in English and Portuguese is a translation pair, not a duplicate.
const slugOwners = new Map();
for (const post of posts) {
	const slug = routeSlug(post);
	const key = `${post.lang}:${slug}`;
	const owners = slugOwners.get(key) ?? [];
	owners.push(post.rel);
	slugOwners.set(key, owners);
}
for (const [key, owners] of slugOwners) {
	if (owners.length > 1) {
		const slug = key.slice(key.indexOf(':') + 1);
		failures.push(`duplicate slug "${slug}": ${owners.join(', ')}`);
	}
}

const claims = new Map();
for (const post of posts) {
	if (post.lang !== 'pt') continue;
	const key = ptTranslationKey(post.data, post.name);
	const owners = claims.get(key) ?? [];
	owners.push(post.rel);
	claims.set(key, owners);
}
for (const [slug, owners] of claims) {
	if (owners.length > 1) {
		failures.push(`multiple Portuguese posts for "${slug}": ${owners.join(', ')}`);
	}
}

// Near-identical titles stay within one language. A Portuguese file is the
// translation of its English counterpart, so it is not compared with the
// English corpus (that comparison flagged translations as duplicate posts).
for (const lang of ['en', 'pt']) {
	const group = posts.filter((post) => post.lang === lang);
	const tokenDocs = new Map();
	const bigramDocs = new Map();
	for (const post of group) {
		post.tokens = significantTokens(post.data.title);
		post.bigrams = bigrams(post.tokens);
		for (const token of new Set(post.tokens)) bump(tokenDocs, token);
		for (const bigram of new Set(post.bigrams)) bump(bigramDocs, bigram);
	}
	for (let i = 0; i < group.length; i++) {
		for (let j = i + 1; j < group.length; j++) {
			const reason = nearIdenticalReason(group[i], group[j], tokenDocs, bigramDocs);
			if (!reason) continue;
			failures.push(
				`near-identical titles (${reason}): "${group[i].data.title}" [${group[i].rel}] and "${group[j].data.title}" [${group[j].rel}]`,
			);
		}
	}
}

if (failures.length === 0) {
	console.log(`check:posts passed (${posts.length} posts)`);
	process.exit(0);
}

console.error(`check:posts failed (${failures.length} issue${failures.length === 1 ? '' : 's'})`);
for (const failure of failures) console.error(`- ${failure}`);
process.exit(1);

function parseFrontmatter(raw, rel) {
	if (!raw.startsWith('---\n') && !raw.startsWith('---\r\n')) {
		return { ok: false, error: 'missing frontmatter' };
	}
	const end = raw.indexOf('\n---', 3);
	if (end === -1) return { ok: false, error: 'unterminated frontmatter' };
	const yaml = raw.slice(raw.indexOf('\n') + 1, end);
	try {
		const data = parseYaml(yaml);
		if (!data || typeof data !== 'object' || Array.isArray(data)) {
			return { ok: false, error: 'frontmatter must be a mapping' };
		}
		return { ok: true, data };
	} catch (error) {
		return { ok: false, error: `invalid frontmatter YAML (${error.message}) in ${rel}` };
	}
}

async function loadCollection(dir, lang) {
	const abs = path.resolve(dir);
	let names;
	try {
		names = await readdir(abs);
	} catch (error) {
		if (error && error.code === 'ENOENT') {
			failures.push(`${dir}: directory not found`);
			return [];
		}
		throw error;
	}
	const loaded = [];
	for (const name of names.filter((entry) => entry.endsWith('.md') || entry.endsWith('.mdx')).sort()) {
		const raw = await readFile(path.join(abs, name), 'utf8');
		const rel = path.posix.join(dir, name);
		const parsed = parseFrontmatter(raw, rel);
		if (!parsed.ok) {
			failures.push(`${rel}: ${parsed.error}`);
			continue;
		}
		loaded.push({ name, rel, lang, ...parsed });
		for (const issue of rawHtmlIssues(raw)) {
			failures.push(`${rel}: raw HTML ${issue}`);
		}
	}
	return loaded;
}

function translationIssues(post, englishBySlug) {
	const value = post.data.translationOf;
	if (value == null) return [];
	if (typeof value !== 'string' || value.trim() === '') {
		return ['invalid translationOf (expected a non-empty string)'];
	}
	const slug = value.trim().toLowerCase();
	if (!englishBySlug.has(slug)) {
		return [`translationOf "${value.trim()}" does not match an English post`];
	}
	return [];
}

function frontmatterIssues(data, { lang = 'en', sharedHero } = {}) {
	const issues = [];
	if (typeof data.title !== 'string' || data.title.trim() === '') {
		issues.push('missing or invalid title (expected a non-empty string)');
	}
	if (typeof data.description !== 'string' || data.description.trim() === '') {
		issues.push('missing or invalid description (expected a non-empty string)');
	}
	if (!validDate(data.pubDate)) {
		issues.push('missing or invalid pubDate (expected a parseable date)');
	}
	if (
		!Array.isArray(data.tags) ||
		data.tags.length === 0 ||
		data.tags.some((tag) => typeof tag !== 'string' || tag.trim() === '')
	) {
		issues.push('missing or invalid tags (expected a non-empty array of non-empty strings)');
	}
	const ownHero = typeof data.heroImage === 'string' && data.heroImage.trim() !== '';
	const hero = ownHero ? data.heroImage : sharedHero;
	if (typeof hero !== 'string' || hero.trim() === '') {
		issues.push(
			lang === 'pt'
				? 'missing or invalid heroImage (set one, or pair with an English post that has one via the same filename or translationOf)'
				: 'missing or invalid heroImage (expected a non-empty string)',
		);
	} else if (/^\s*(javascript|data):/i.test(hero)) {
		issues.push('invalid heroImage (javascript: and data: URLs are not allowed)');
	} else if (!hero.startsWith('/') && !/^https?:\/\//i.test(hero)) {
		issues.push('invalid heroImage (expected a site path or http(s) URL)');
	}
	return issues;
}

function validDate(value) {
	if (value instanceof Date) return !Number.isNaN(value.getTime());
	if (typeof value !== 'string' || value.trim() === '') return false;
	return !Number.isNaN(new Date(value).getTime());
}

function rawHtmlIssues(raw) {
	const issues = [];
	const tags = new Set();
	for (const match of raw.matchAll(RAW_TAG)) tags.add(match[1].toLowerCase());
	for (const tag of tags) issues.push(`<${tag}>`);
	const handlers = new Set();
	for (const match of raw.matchAll(ON_ATTR)) handlers.add(match[1].toLowerCase());
	for (const handler of handlers) issues.push(`${handler}=`);
	return issues;
}

function routeSlug(post) {
	if (typeof post.data.slug === 'string' && post.data.slug.trim()) {
		return post.data.slug.trim().toLowerCase();
	}
	return path.basename(post.name, path.extname(post.name)).toLowerCase();
}

function normalizeTitle(title) {
	return String(title)
		.toLowerCase()
		.replace(/[—–/]/g, ' ')
		.replace(/-/g, ' ')
		.replace(/%/g, ' % ')
		.replace(/[^a-z0-9% ]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/(\d+)\s+%/g, '$1%');
}

function significantTokens(title) {
	if (typeof title !== 'string') return [];
	return normalizeTitle(title)
		.split(' ')
		.filter((token) => token && !STOP.has(token) && (token.length > 2 || /\d/.test(token)));
}

function bigrams(tokens) {
	const pairs = [];
	for (let i = 0; i < tokens.length - 1; i++) pairs.push(`${tokens[i]} ${tokens[i + 1]}`);
	return pairs;
}

function bump(map, key) {
	map.set(key, (map.get(key) ?? 0) + 1);
}

function similarity(a, b) {
	if (a === b) return 1;
	const max = Math.max(a.length, b.length);
	if (max === 0) return 1;
	return 1 - levenshtein(a, b) / max;
}

function levenshtein(a, b) {
	const prev = new Array(b.length + 1);
	const next = new Array(b.length + 1);
	for (let j = 0; j <= b.length; j++) prev[j] = j;
	for (let i = 1; i <= a.length; i++) {
		next[0] = i;
		for (let j = 1; j <= b.length; j++) {
			const cost = a[i - 1] === b[j - 1] ? 0 : 1;
			next[j] = Math.min(next[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
		}
		for (let j = 0; j <= b.length; j++) prev[j] = next[j];
	}
	return prev[b.length];
}

function nearIdenticalReason(left, right, tokenDocs, bigramDocs) {
	const a = normalizeTitle(left.data.title ?? '');
	const b = normalizeTitle(right.data.title ?? '');
	if (a && a === b) return 'normalized titles match';
	const ratio = similarity(a, b);
	if (ratio >= 0.82) return `title similarity ${ratio.toFixed(2)}`;

	const shared = left.tokens.filter((token) => right.tokens.includes(token));
	const sharedSet = new Set(shared);
	const digitAnchors = [...sharedSet].filter(
		(token) => /\d/.test(token) && (tokenDocs.get(token) ?? 0) <= 3,
	);
	const extra = [...sharedSet].filter((token) => !digitAnchors.includes(token));
	if (digitAnchors.length > 0 && extra.length >= 2) {
		return `shared rare marker ${digitAnchors.join(', ')} plus ${extra.join(', ')}`;
	}

	const sharedBigrams = [...new Set(left.bigrams.filter((bigram) => right.bigrams.includes(bigram)))].filter(
		(bigram) => (bigramDocs.get(bigram) ?? 0) <= 3,
	);
	if (sharedBigrams.length > 0 && (sharedSet.size >= 3 || ratio >= 0.5)) {
		return `shared phrase "${sharedBigrams[0]}"`;
	}
	return null;
}
