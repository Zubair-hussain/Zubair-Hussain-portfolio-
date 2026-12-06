import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-url';
import { getAllPosts } from '@/lib/blog';
import { SITE_PAGES } from '@/lib/site-pages';

export const dynamic = 'force-static';
export const revalidate = false;

/**
 * One entry per URL, no hreflang/language alternates. Only canonical
 * https://zubairhussain.xyz/blogs/ URLs are listed (never /blog/, www or http).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const posts = await getAllPosts();

  const latestPostModified = posts.reduce<Date>((latest, post) => {
    const updated = post.isoUpdated ? new Date(post.isoUpdated) : null;
    return updated && updated > latest ? updated : latest;
  }, new Date(0));

  const postEntries: MetadataRoute.Sitemap = posts.map((post) => {
    return {
      url: `${siteUrl}/blogs/${post.slug}`,
      lastModified: post.isoUpdated ? new Date(post.isoUpdated) : new Date(),
      changeFrequency: 'weekly',
      priority: post.lang === 'en' ? 0.7 : 0.5,
    };
  });

  const pageEntries: MetadataRoute.Sitemap = SITE_PAGES.map((page) => ({
    url: `${siteUrl}${page.path === '/' ? '' : page.path}`,
    lastModified:
      page.path === '/' || page.path === '/blogs'
        ? latestPostModified.getTime() > 0 ? latestPostModified : new Date()
        : new Date(page.updated),
    priority: page.priority,
  }));

  return [...pageEntries, ...postEntries];
}
