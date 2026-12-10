import { getAbsoluteLocaleUrl, getLocaleByPath, getRelativeLocaleUrl } from 'astro:i18n';
import { defaultLang, ui, type Lang, type UiKey } from './ui';

/** Routes that have a translated pair. Home, /links, and /3d; anything else stays English-only. */
const PAIRED_PATHS = new Set(['/', '/pt/', '/links/', '/pt/links/', '/3d/', '/pt/3d/']);

/**
 * Header blog link. Stays on the English index so the home page nav does not
 * change. Portuguese posts are listed at `/pt/blog/`.
 */
export const blogHref = '/blog';

export function getLangFromUrl(url: URL): Lang {
  const [, segment] = url.pathname.split('/');
  if (segment === 'pt') return 'pt';
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: UiKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** BCP 47 tag for `<html lang>`: `en`, or `pt-BR` for the `pt` path. */
export function htmlLang(lang: Lang): string {
  return getLocaleByPath(lang);
}

/** Home URL for a locale. Default locale stays unprefixed (`/`). */
export function localeHome(lang: Lang): string {
  const path = getRelativeLocaleUrl(lang, '/');
  if (path === '' || path === '/') return '/';
  return path.endsWith('/') ? path : `${path}/`;
}

export function homeAnchor(lang: Lang, id: 'about' | 'work' | 'contact'): string {
  return `${localeHome(lang)}#${id}`;
}

/** Path without the locale prefix, always with a trailing slash. `/pt/links/` → `/links/`. */
export function unlocalizedPath(pathname: string): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (path === '/pt/') return '/';
  if (path.startsWith('/pt/')) return path.slice(3);
  return path;
}

/** Same path in another locale. Home stays `/` and `/pt/`. */
function localePath(lang: Lang, bare: string): string {
  if (bare === '/') return localeHome(lang);
  const segment = bare.replace(/^\/+|\/+$/g, '');
  const path = getRelativeLocaleUrl(lang, segment);
  if (path === '' || path === '/') return '/';
  const leading = path.startsWith('/') ? path : `/${path}`;
  return leading.endsWith('/') ? leading : `${leading}/`;
}

/** Absolute locale URL with the trailing slash the directory build emits. */
export function absoluteLocaleUrl(lang: Lang, path = '/'): string {
  const url = new URL(getAbsoluteLocaleUrl(lang, path));
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  url.search = '';
  url.hash = '';
  return url.href;
}

export function canonicalHref(pathname: string, site: URL): string {
  const path = pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  return new URL(path, site).href;
}

/**
 * Language switcher target.
 * Paired routes swap to the same path in the other locale
 * (`/` ↔ `/pt/`, `/links/` ↔ `/pt/links/`, `/3d/` ↔ `/pt/3d/`). Pages without a pair keep EN
 * on the current URL and send PT to the Portuguese home.
 */
export function localeSwitchHref(pathname: string, target: Lang): string {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (PAIRED_PATHS.has(path)) return localePath(target, unlocalizedPath(path));
  if (target === 'en') return path.startsWith('/pt/') ? path.replace(/^\/pt\//, '/') : path;
  return localeHome('pt');
}
