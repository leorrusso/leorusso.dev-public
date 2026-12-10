import { getCollection } from 'astro:content';
import { blogPtHasEntries, ptTranslationKey, routeSlug } from './blog-pair.mjs';

export interface PostPair {
  en: string;
  pt: string;
}

/** Header targets for a blog post that exists in both languages. Null otherwise. */
export async function pairedPostHrefs(pathname: string): Promise<PostPair | null> {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const english = path.match(/^\/blog\/([^/]+)\/$/);
  const portuguese = path.match(/^\/pt\/blog\/([^/]+)\/$/);
  if (!english && !portuguese) return null;
  if (!(await blogPtHasEntries())) return null;

  const ptPosts = await getCollection('blogPt');
  if (english) {
    const pt = ptPosts.find((entry) => ptTranslationKey(entry.data, entry.id) === english[1].toLowerCase());
    if (!pt) return null;
    return { en: `/blog/${english[1]}`, pt: `/pt/blog/${pt.id}` };
  }

  const pt = ptPosts.find((entry) => routeSlug(entry.id) === portuguese![1].toLowerCase());
  if (!pt) return null;
  const key = ptTranslationKey(pt.data, pt.id);
  const enPosts = await getCollection('blog');
  const en = enPosts.find((entry) => routeSlug(entry.id) === key);
  if (!en) return null;
  return { en: `/blog/${en.id}`, pt: `/pt/blog/${pt.id}` };
}
