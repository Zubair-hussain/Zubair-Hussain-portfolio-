import { describe, expect, it } from "vitest";
import { canonicalArticlePath } from "@/lib/hreflang";
import { generateMetadata } from "@/app/blogs/[slug]/page";
import sitemap from "@/app/sitemap";
import { getSiteUrl } from "@/lib/site-url";
import posts from "@/generated/blog-posts.json";

const SITE = getSiteUrl();

describe("single canonical URL, no language alternates", () => {
  it("rewrites legacy /blog/ and own-site absolute URLs to /blogs/", () => {
    expect(canonicalArticlePath("/blog/x")).toBe("/blogs/x");
    expect(canonicalArticlePath("https://www.zubairhussain.xyz/blog/x/")).toBe("/blogs/x");
  });

  it("article metadata has only a self canonical", async () => {
    const translated = (posts as Array<{ slug: string; translations: unknown[] }>).filter(
      (p) => p.translations.length > 0,
    );
    for (const post of translated.slice(0, 10)) {
      const meta = await generateMetadata({ params: Promise.resolve({ slug: post.slug }) });
      expect(meta.alternates).toEqual({ canonical: `${SITE}/blogs/${post.slug}` });
    }
  });

  it("sitemap lists each URL once with no hreflang alternates", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const entry of entries) expect(entry.alternates).toBeUndefined();
  });
});
