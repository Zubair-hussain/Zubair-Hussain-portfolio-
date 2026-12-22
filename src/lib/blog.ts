/**
 * ============================================================================
 *  BLOG — Shared Blogger data layer
 * ============================================================================
 *  One place that turns the raw Blogger JSON feed into normalized posts that
 *  are rendered natively on this site (NOT redirected to Blogger). Used by:
 *    - /api/articles         (the home "Articles" grid)
 *    - /blogs/[slug]          (the native reader page + per-article OG tags)
 *    - /api/chat             (so the AI bot links to the on-site article pages)
 *    - /sitemap.ts           (so every article is indexable)
 *
 *  Because everything reads from here, publishing a new Blogger post makes it
 *  appear on the site, in the bot, and in the sitemap with no code changes.
 * ============================================================================
 */

import { reconcileTranslations } from "@/lib/hreflang";
import { PROFILE } from "@/lib/zubair-profile";
import generatedBlogPosts from "@/generated/blog-posts.json";
import { applySeoOverrides } from "@/lib/seo-overrides";

export interface BlogPost {
  /** URL-safe id derived from the Blogger permalink (e.g. gta-6-map-leak-explained). */
  slug: string;
  title: string;
  /** Optional search/social title; falls back to the visible article title. */
  seoTitle: string;
  /** Short, plain-text teaser for cards + meta descriptions. */
  excerpt: string;
  /** SEO description authored in Blogger, with a clean content fallback. */
  seoDescription: string;
  /** Open Graph title (Facebook, LinkedIn, WhatsApp); falls back to seoTitle. */
  ogTitle?: string;
  /** Open Graph description; falls back to seoDescription. */
  ogDescription?: string;
  /** X/Twitter card title; falls back to ogTitle. */
  twitterTitle?: string;
  /** X/Twitter card description; falls back to ogDescription. */
  twitterDescription?: string;
  /** Sanitized post body HTML, safe to render with dangerouslySetInnerHTML. */
  contentHtml: string;
  tags: string[];
  /** Blogger labels plus any authored meta-keywords, used by page metadata. */
  seoKeywords: string[];
  readTime: string;
  /** Human-friendly date, e.g. "Aug 28, 2026". */
  date: string;
  /** ISO published date for <time> + structured data. */
  isoDate: string;
  /** ISO last-updated date (may equal isoDate). */
  isoUpdated: string;
  /** On-site reader URL. */
  url: string;
  /** Original Blogger permalink (kept for a "View original" link + canonical). */
  sourceUrl: string;
  /** First image found in the post, used for the OG/Twitter card. */
  image: string | null;
  /** Detected content language (BCP-47), e.g. "en", "ur", "hi". */
  lang: string;
  /** Safe links to translations published/configured on Blogger. */
  translations: Array<{ lang: string; url: string }>;
  trending: boolean;
}

interface BloggerTextNode {
  $t?: string;
}

interface BloggerFeedEntry {
  title?: BloggerTextNode;
  content?: BloggerTextNode;
  summary?: BloggerTextNode;
  published?: BloggerTextNode;
  updated?: BloggerTextNode;
  category?: Array<{ term?: string }>;
  link?: Array<{ rel?: string; href?: string }>;
  media$thumbnail?: { url?: string };
}

interface BloggerApiPost {
  id?: string;
  title?: string;
  content?: string;
  published?: string;
  updated?: string;
  url?: string;
  labels?: string[];
  images?: Array<{ url?: string }>;
}

interface PortfolioContentBlock {
  lang: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle: string;
  twitterDescription: string;
  seoKeywords: string[];
  tags: string[];
  slug: string;
  image: string;
  contentHtml: string;
}

// Blogger caps `max-results` per request, so we page through the feed with
// `start-index` until it's exhausted. PAGE_SIZE is the per-request batch and
// HARD_CAP is a safety ceiling so a huge blog can never spin forever.
const PAGE_SIZE = 25;
const HARD_CAP = 600;
// Unknown article routes check only the newest Blogger sources. This closes the
// publication-to-deployment gap without making normal page views depend on
// Blogger or repeatedly downloading the complete archive.
const LIVE_FALLBACK_SOURCE_LIMIT = 10;
const LIVE_FALLBACK_TTL_MS = 5 * 60 * 1000;
// This portfolio reads from one fixed public blog. Keep the ID here so every
// deployment uses the same source without requiring environment configuration.
const BLOGGER_BLOG_ID = "8399042753426695965";
const BLOGGER_API_KEY = process.env.BLOGGER_API_KEY?.trim();

function feedUrl(
  startIndex: number,
  includeContent: boolean,
  maxResults = PAGE_SIZE,
) {
  const base = includeContent
    ? PROFILE.sources.blogFeed
    : PROFILE.sources.blogFeed.replace("/posts/default?", "/posts/summary?");
  return `${base}&max-results=${maxResults}&start-index=${startIndex}`;
}

function apiUrl(
  includeContent: boolean,
  pageToken?: string,
  maxResults = 50,
) {
  const params = new URLSearchParams({
    key: BLOGGER_API_KEY || "",
    fetchBodies: String(includeContent),
    fetchImages: "true",
    maxResults: String(maxResults),
    status: "live",
  });
  if (pageToken) params.set("pageToken", pageToken);
  return `https://www.googleapis.com/blogger/v3/blogs/${BLOGGER_BLOG_ID}/posts?${params}`;
}

/* ------------------------------- utilities ------------------------------- */

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&middot;/g, "·")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&#(\d+);/g, (_match, code: string) =>
      String.fromCodePoint(Number(code)),
    )
    .replace(/&#x([\da-f]+);/gi, (_match, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    );
}

function stripHtml(value: string) {
  return decodeEntities(
    value
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<head\b[\s\S]*?<\/head>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]*>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function commaSeparated(value: string) {
  return value
    .split(",")
    .map((item) => stripHtml(item).trim())
    .filter(Boolean);
}

function safeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Read portfolio-only article variants stored inside Blogger HTML comments.
 * Blogger renders none of this text, while its full-content API/feed keeps the
 * marker available for this site to consume.
 *
 * Repeat this format once per language:
 *   PORTFOLIO-CONTENT:en
 *   TITLE: Portfolio article title
 *   SEO_TITLE / OG_TITLE / TWITTER_TITLE: optional search and social titles
 *   SEO_DESCRIPTION: Search description
 *   OG_DESCRIPTION / TWITTER_DESCRIPTION: optional social descriptions
 *   SEO_KEYWORDS: keyword one, keyword two
 *   ---
 *   <article><p>Complete portfolio-only body.</p></article>
 *   END PORTFOLIO-CONTENT
 * The whole block, including those markers, must be inside one HTML comment.
 */
function portfolioContentBlocks(value: string): PortfolioContentBlock[] {
  const blocks: PortfolioContentBlock[] = [];
  const marker =
    /<!--\s*PORTFOLIO-CONTENT(?:\s*:\s*([a-z0-9-]+)|\s+lang\s*=\s*["']?([a-z0-9-]+)["']?)?\s*\r?\n([\s\S]*?)\r?\n\s*END\s+PORTFOLIO-CONTENT\s*-->/gi;

  for (const match of value.matchAll(marker)) {
    const lang = (match[1] || match[2] || "en").toLowerCase();
    const payload = match[3];
    const divider = payload.match(/^\s*---\s*$/m);
    if (divider?.index === undefined) continue;

    const header = payload.slice(0, divider.index);
    const contentHtml = payload.slice(divider.index + divider[0].length).trim();
    if (!contentHtml) continue;

    const fields = new Map<string, string>();
    for (const line of header.split(/\r?\n/)) {
      const field = line.match(/^\s*([A-Z][A-Z0-9_-]*)\s*:\s*(.*?)\s*$/i);
      if (field) fields.set(field[1].toUpperCase(), field[2]);
    }

    const description = fields.get("DESCRIPTION") || "";
    blocks.push({
      lang,
      title: stripHtml(fields.get("TITLE") || ""),
      seoTitle: stripHtml(fields.get("SEO_TITLE") || ""),
      excerpt: stripHtml(
        fields.get("EXCERPT") || fields.get("SHORT_DESCRIPTION") || description,
      ),
      seoDescription: stripHtml(fields.get("SEO_DESCRIPTION") || description),
      ogTitle: stripHtml(fields.get("OG_TITLE") || fields.get("SOCIAL_TITLE") || ""),
      ogDescription: stripHtml(
        fields.get("OG_DESCRIPTION") || fields.get("SOCIAL_DESCRIPTION") || "",
      ),
      twitterTitle: stripHtml(fields.get("TWITTER_TITLE") || fields.get("X_TITLE") || ""),
      twitterDescription: stripHtml(
        fields.get("TWITTER_DESCRIPTION") || fields.get("X_DESCRIPTION") || "",
      ),
      seoKeywords: commaSeparated(
        fields.get("SEO_KEYWORDS") || fields.get("KEYWORDS") || "",
      ),
      tags: commaSeparated(fields.get("TAGS") || ""),
      slug: safeSlug(fields.get("SLUG") || ""),
      image: normalizeUrl(fields.get("IMAGE") || ""),
      contentHtml,
    });
  }

  return blocks;
}

/**
 * Blogger accepts arbitrary HTML, including complete documents pasted into the
 * editor. Only render the actual article region so embedded metadata, headers,
 * navigation and footers cannot leak into excerpts or create nested documents.
 */
function extractArticleContent(value: string) {
  let content = value.replace(/<!--[\s\S]*?-->/g, " ").trim();
  const body = content.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (body) content = body[1];

  const article = content.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i);
  if (article) content = article[1].trim();

  if (!article) {
    const main = content.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    if (main) content = main[1].trim();
  }

  // Older posts contain authoring notes or markdown before their real scoped
  // article wrapper. Start at that wrapper so those notes never render.
  const knownWrapper = content.match(
    /<(?:article|main|div)\b[^>]*class\s*=\s*["'][^"']*(?:zx-post|zh-post|pv-post)[^"']*["'][^>]*>/i,
  );
  if (knownWrapper?.index && knownWrapper.index > 0)
    content = content.slice(knownWrapper.index);

  return content;
}

function hasClass(attrs: string, className: string) {
  const classes = attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i)?.[1] || "";
  return classes.split(/\s+/).includes(className);
}

/** Remove one HTML element, including nested elements of the same tag. */
function removeElement(html: string, start: number, tag: string): string {
  const openingEnd = html.indexOf(">", start);
  if (openingEnd < 0 || html.slice(start, openingEnd + 1).endsWith("/>")) {
    return html.slice(0, start) + html.slice(Math.max(openingEnd + 1, start));
  }

  const token = new RegExp(`<\\/?${tag}\\b[^>]*>`, "gi");
  token.lastIndex = openingEnd + 1;
  let depth = 1;
  let match: RegExpExecArray | null;
  while ((match = token.exec(html))) {
    if (match[0].startsWith("</")) depth -= 1;
    else if (!match[0].endsWith("/>")) depth += 1;
    if (depth === 0) return html.slice(0, start) + html.slice(token.lastIndex);
  }

  return html.slice(0, start);
}

/** Keep the English article while removing Blogger-only JS translation UI. */
function removeTranslationArtifacts(value: string): string {
  let html = value;
  const opening = /<([a-z][\w:-]*)\b([^>]*)>/gi;
  let match: RegExpExecArray | null;

  while ((match = opening.exec(html))) {
    const [whole, tag, attrs] = match;
    const id = attrs.match(/\bid\s*=\s*["']([^"']*)["']/i)?.[1]?.toLowerCase();
    const htmlFor = attrs
      .match(/\bfor\s*=\s*["']([^"']*)["']/i)?.[1]
      ?.toLowerCase();
    const isNonEnglishPane = hasClass(attrs, "pane") && !hasClass(attrs, "on");
    const remove =
      hasClass(attrs, "langbar") ||
      hasClass(attrs, "pv-bar") ||
      isNonEnglishPane ||
      (tag.toLowerCase() === "select" && (id === "lang" || id === "pvlang")) ||
      (tag.toLowerCase() === "label" &&
        (htmlFor === "lang" || htmlFor === "pvlang")) ||
      (tag.toLowerCase() === "button" && /\bdata-l\s*=/.test(attrs));

    if (
      !remove ||
      /^(?:meta|link|img|br|hr|input)$/i.test(tag) ||
      whole.endsWith("/>")
    )
      continue;
    html = removeElement(html, match.index, tag);
    opening.lastIndex = match.index;
  }

  return html;
}

function attributes(tag: string): Record<string, string> {
  const result: Record<string, string> = {};
  const attribute = /([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g;
  let match: RegExpExecArray | null;
  while ((match = attribute.exec(tag)))
    result[match[1].toLowerCase()] = decodeEntities(match[3]);
  return result;
}

function metaContent(html: string, key: string): string {
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    if (
      (attrs.name || attrs.property || "").toLowerCase() === key.toLowerCase()
    ) {
      return (attrs.content || "").trim();
    }
  }
  return "";
}

function commentSearchDescription(html: string): string {
  const match = html.match(
    /BLOGGER SEARCH DESCRIPTION\s*:\s*([\s\S]*?)(?:\r?\n\s*\r?\n|\r?\n(?:IMPORTANT|CHECK|GENERATED|FINAL)\b|-->)/i,
  );
  return match ? stripHtml(match[1]).trim() : "";
}

function authoredTranslations(
  html: string,
): Array<{ lang: string; url: string }> {
  const translations = new Map<string, string>();
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = attributes(match[0]);
    const lang = attrs.hreflang?.toLowerCase();
    if (
      attrs.rel?.toLowerCase() === "alternate" &&
      lang &&
      lang !== "en" &&
      lang !== "x-default" &&
      attrs.href
    ) {
      translations.set(lang, normalizeUrl(attrs.href));
    }
  }
  return [...translations].map(([lang, url]) => ({ lang, url }));
}

/**
 * Lightweight, dependency-free sanitizer for Blogger post bodies. The content
 * is authored by Zubair (trusted), but we still strip anything script-like so a
 * copied embed can never run in the reader page.
 */
function sanitizeHtml(value: string) {
  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<head\b[\s\S]*?<\/head>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<link\b[^>]*>/gi, "")
    .replace(
      /<(?:meta|base|title)\b[^>]*>(?:[\s\S]*?<\/(?:meta|base|title)>)?/gi,
      "",
    )
    .replace(/<\/?(?:html|body)\b[^>]*>/gi, "")
    .replace(
      /<iframe\b([^>]*)srcdoc\s*=\s*(?:"[^"]*"|'[^']*')[^>]*>[\s\S]*?<\/iframe>/gi,
      "",
    )
    // No language-alternate signals anywhere: one canonical URL per page.
    .replace(/\shreflang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/\son\w+\s*=\s*[^\s>]+/gi, "")
    .replace(/(href|src)\s*=\s*"javascript:[^"]*"/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*'javascript:[^']*'/gi, "$1='#'")
    .trim();
}

function clamp(value: string, maxLength: number) {
  return value.length > maxLength
    ? `${value.slice(0, maxLength - 1).trimEnd()}…`
    : value;
}

function formatDate(value: string) {
  if (!value) return "Recent";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Recent";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsed);
}

function estimateReadTime(text: string) {
  const words = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} min`;
}

/** Ensure a URL is absolute + https (Blogger sometimes emits protocol-relative). */
function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("http://"))
    return trimmed.replace(/^http:\/\//i, "https://");
  return trimmed;
}

/**
 * Blogger serves images through googleusercontent with a size segment like
 * `/s72-c/` or `/w400-h300/`. Those thumbnails are too small for an OG card, so
 * upgrade them to a large, uncropped size.
 */
function upgradeBloggerImage(url: string): string {
  return normalizeUrl(
    url.replace(
      /\/(?:s\d+(?:-c)?|w\d+-h\d+(?:-[a-z-]+)?|s\d+-w\d+-h\d+)\//i,
      "/s1200/",
    ),
  );
}

/** Grab the first real content image (for the OG/Twitter card), OG-sized. */
function firstImage(html: string, thumbnail?: string): string | null {
  const match = html.match(/<img[^>]+src\s*=\s*["']([^"']+)["']/i);
  if (match) return upgradeBloggerImage(match[1]);
  if (thumbnail) return upgradeBloggerImage(thumbnail);
  return null;
}

/**
 * Detect the post's primary language from its script so we can set the correct
 * `lang`/`og:locale` when a post is written in Urdu, Hindi, Russian, etc. Latin
 * text falls back to English.
 */
function detectLang(text: string): string {
  const sample = text.slice(0, 400);
  if (/[؀-ۿ]/.test(sample)) return "ur"; // Arabic script → Urdu
  if (/[ऀ-ॿ]/.test(sample)) return "hi"; // Devanagari → Hindi
  if (/[Ѐ-ӿ]/.test(sample)) return "ru"; // Cyrillic → Russian
  return "en";
}

/**
 * Make the rendered body SEO- and a11y-friendly:
 *  - keep a single <h1> on the page (demote any in-body h1 to h2),
 *  - give every image an alt fallback + lazy loading + OG-quality src,
 *  - make outbound links safe (rel=noopener) and open in a new tab.
 */
function enhanceContent(html: string, title: string): string {
  return (
    html
      // Only the page title should be an <h1>.
      .replace(/<(\/?)h1(\s|>)/gi, "<$1h2$2")
      // Upgrade + lazy-load images, and ensure an alt attribute exists.
      .replace(/<img\b([^>]*?)\/?>/gi, (_m, attrs: string) => {
        let a = attrs;
        const srcMatch = a.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        if (srcMatch) {
          a = a.replace(
            srcMatch[0],
            `src="${upgradeBloggerImage(srcMatch[1])}"`,
          );
        }
        if (!/\balt\s*=/.test(a)) a += ` alt="${title.replace(/"/g, "")}"`;
        if (!/\bloading\s*=/.test(a)) a += ' loading="lazy"';
        if (!/\bdecoding\s*=/.test(a)) a += ' decoding="async"';
        return `<img${a}>`;
      })
      // Outbound links: safe + new tab.
      .replace(/<a\b([^>]*?)>/gi, (_m, attrs: string) => {
        let a = attrs;
        if (/href\s*=\s*["']https?:/i.test(a)) {
          if (!/\brel\s*=/.test(a)) a += ' rel="noopener noreferrer"';
          if (!/\btarget\s*=/.test(a)) a += ' target="_blank"';
        }
        return `<a${a}>`;
      })
  );
}

/** Derive a stable slug from the Blogger permalink, with sensible fallbacks. */
function slugFromLink(href: string, title: string, index: number): string {
  try {
    const path = new URL(href).pathname; // e.g. /2026/08/gta-6-map-leak-explained.html
    const last = path.split("/").filter(Boolean).pop() || "";
    const cleaned = last.replace(/\.html?$/i, "").trim();
    if (cleaned) return cleaned;
  } catch {
    /* fall through */
  }

  const fromTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return fromTitle || `post-${index + 1}`;
}

/* ------------------------------- fetching -------------------------------- */

function toIso(value: string): string {
  if (!value) return "";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
}

function mapEntry(entry: BloggerFeedEntry, index: number): BlogPost[] {
  const link = (entry.link || []).find((item) => item.rel === "alternate");
  const sourceUrl = normalizeUrl(link?.href || PROFILE.socials.blog);
  const rawContent = entry.content?.$t || entry.summary?.$t || "";
  const bloggerTitle = stripHtml(entry.title?.$t || "Untitled Article");
  const baseSlug = slugFromLink(sourceUrl, bloggerTitle, index);
  const portfolioBlocks = portfolioContentBlocks(rawContent);

  const categories = (entry.category || [])
    .map((category) => category.term)
    .filter((term): term is string => Boolean(term))
    .slice(0, 3);

  const publishedIso = toIso(entry.published?.$t || entry.updated?.$t || "");
  const updatedIso = toIso(entry.updated?.$t || entry.published?.$t || "");
  const bloggerDescription =
    metaContent(rawContent, "description") ||
    commentSearchDescription(rawContent) ||
    metaContent(rawContent, "og:description");
  const bloggerKeywords = commaSeparated(metaContent(rawContent, "keywords"));

  // No marked blocks means this is an older post: preserve the original
  // Blogger normalization path exactly as before.
  const variants: PortfolioContentBlock[] = portfolioBlocks.length
    ? portfolioBlocks
    : [
        {
          lang: "",
          title: bloggerTitle,
          seoTitle: "",
          excerpt: "",
          seoDescription: bloggerDescription,
          ogTitle: "",
          ogDescription: "",
          twitterTitle: "",
          twitterDescription: "",
          seoKeywords: bloggerKeywords,
          tags: [],
          slug: baseSlug,
          image: "",
          contentHtml: rawContent,
        },
      ];

  const posts = variants.map((variant, variantIndex): BlogPost => {
    const title = variant.title || bloggerTitle;
    const articleContent = extractArticleContent(variant.contentHtml);
    const primaryArticleContent = removeTranslationArtifacts(articleContent);
    const contentHtml = enhanceContent(
      sanitizeHtml(primaryArticleContent),
      title,
    );
    const plainText = stripHtml(primaryArticleContent) || title;
    const lang = variant.lang || detectLang(`${title} ${plainText}`);
    const slug =
      variant.slug ||
      (variantIndex === 0 || lang === "en" ? baseSlug : `${baseSlug}-${lang}`);
    const contentTags = variant.tags.length ? variant.tags : categories;
    const tags = contentTags.length ? contentTags : ["Blog"];
    const seoDescription =
      variant.seoDescription || bloggerDescription || clamp(plainText, 220);
    const seoKeywords = [
      ...new Set([
        ...(variant.seoKeywords.length ? variant.seoKeywords : bloggerKeywords),
        ...contentTags,
      ]),
    ].slice(0, 30);

    // Each title and description falls back to the next most specific one, so a
    // post with only TITLE filled in still gets complete search and social tags.
    const seoTitle = variant.seoTitle || title;
    const ogTitle = variant.ogTitle || seoTitle;
    const ogDescription = variant.ogDescription || seoDescription;

    return {
      slug,
      title,
      seoTitle,
      excerpt: clamp(variant.excerpt || seoDescription, 160),
      seoDescription,
      ogTitle,
      ogDescription,
      twitterTitle: variant.twitterTitle || ogTitle,
      twitterDescription: variant.twitterDescription || ogDescription,
      contentHtml,
      tags,
      seoKeywords: seoKeywords.length ? seoKeywords : ["Blog"],
      readTime: estimateReadTime(plainText),
      date: formatDate(entry.published?.$t || entry.updated?.$t || ""),
      isoDate: publishedIso,
      isoUpdated: updatedIso || publishedIso,
      url: `/blogs/${slug}`,
      sourceUrl,
      image: variant.image
        ? upgradeBloggerImage(variant.image)
        : firstImage(variant.contentHtml, entry.media$thumbnail?.url),
      lang,
      translations: [],
      trending: false,
    };
  });

  if (portfolioBlocks.length > 0) {
    for (const post of posts) {
      post.translations = posts
        .filter((candidate) => candidate.slug !== post.slug)
        .map((candidate) => ({ lang: candidate.lang, url: candidate.url }));
    }
  } else {
    posts[0].translations = authoredTranslations(rawContent);
  }

  return posts;
}

function mapApiPost(post: BloggerApiPost, index: number): BlogPost[] {
  return mapEntry(
    {
      title: { $t: post.title || "Untitled Article" },
      content: { $t: post.content || "" },
      published: { $t: post.published || "" },
      updated: { $t: post.updated || "" },
      category: (post.labels || []).map((term) => ({ term })),
      link: post.url ? [{ rel: "alternate", href: post.url }] : [],
      media$thumbnail: post.images?.[0]?.url
        ? { url: post.images[0].url }
        : undefined,
    },
    index,
  );
}

async function getPostsFromApi(
  includeContent: boolean,
  sourceLimit = HARD_CAP,
): Promise<BlogPost[] | null> {
  if (!BLOGGER_API_KEY) return null;

  const posts: BloggerApiPost[] = [];
  let pageToken: string | undefined;
  const safeSourceLimit = Math.max(1, Math.min(sourceLimit, HARD_CAP));

  try {
    do {
      const remaining = safeSourceLimit - posts.length;
      const response = await fetch(
        apiUrl(includeContent, pageToken, Math.min(50, remaining)),
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );
      if (!response.ok) return null;

      const data = (await response.json()) as {
        items?: BloggerApiPost[];
        nextPageToken?: string;
      };
      posts.push(...(data.items || []));
      pageToken = data.nextPageToken;
    } while (pageToken && posts.length < safeSourceLimit);

    return sortAndMarkNewest(
      posts.slice(0, safeSourceLimit).flatMap(mapApiPost),
    );
  } catch {
    return null;
  }
}

/**
 * Fetch + normalize EVERY post, paging through the Blogger feed so the count is
 * not capped (a blog with 5 or 200 posts both work). Never throws — returns
 * whatever it collected (possibly []) on any failure.
 */
async function fetchPosts(
  includeContent: boolean,
  sourceLimit = HARD_CAP,
): Promise<BlogPost[]> {
  const safeSourceLimit = Math.max(1, Math.min(sourceLimit, HARD_CAP));
  const apiPosts = await getPostsFromApi(includeContent, safeSourceLimit);
  if (apiPosts?.length) return apiPosts;

  const rawEntries: BloggerFeedEntry[] = [];

  try {
    for (
      let startIndex = 1;
      startIndex <= safeSourceLimit;
      startIndex += PAGE_SIZE
    ) {
      const remaining = safeSourceLimit - rawEntries.length;
      const pageSize = Math.min(PAGE_SIZE, remaining);
      const response = await fetch(
        feedUrl(startIndex, includeContent, pageSize),
        {
          headers: { Accept: "application/json" },
          cache: "no-store",
        },
      );
      if (!response.ok) break;

      const data = (await response.json()) as {
        feed?: { entry?: BloggerFeedEntry[] };
      };
      const entries = data.feed?.entry || [];
      if (entries.length === 0) break;

      rawEntries.push(...entries.slice(0, remaining));
      // Last page reached when Blogger returns fewer than a full batch.
      if (entries.length < pageSize) break;
    }
  } catch {
    /* return whatever we managed to collect */
  }

  const uniqueSlugs = new Set<string>();
  const uniqueSourcesAndLanguages = new Set<string>();
  const uniquePosts = rawEntries.flatMap(mapEntry).filter((post) => {
    const sourceLanguageKey = `${post.sourceUrl}|${post.lang}`;
    if (
      uniqueSlugs.has(post.slug) ||
      uniqueSourcesAndLanguages.has(sourceLanguageKey)
    )
      return false;
    uniqueSlugs.add(post.slug);
    uniqueSourcesAndLanguages.add(sourceLanguageKey);
    return true;
  });

  return sortAndMarkNewest(uniquePosts);
}

/**
 * Blogger normally returns newest posts first, but make that contract explicit
 * so homepage rotation, the archive, and the sitemap cannot depend on API order.
 */
function sortAndMarkNewest(posts: BlogPost[]): BlogPost[] {
  const sorted = [...posts].sort((a, b) => {
    const aTime = Date.parse(a.isoDate);
    const bTime = Date.parse(b.isoDate);
    const safeATime = Number.isNaN(aTime) ? 0 : aTime;
    const safeBTime = Number.isNaN(bTime) ? 0 : bTime;
    return safeBTime - safeATime;
  });

  return sorted.map((post, index) => ({
    ...post,
    tags:
      index === 0
        ? [
            "Most Recent",
            "Trending",
            ...post.tags.filter(
              (tag) => tag !== "Most Recent" && tag !== "Trending",
            ).slice(0, 1),
          ]
        : post.tags.filter(
            (tag) => tag !== "Most Recent" && tag !== "Trending",
          ),
    trending: index === 0,
  }));
}

/** One card per Blogger source; translations stay available from the reader. */
function primaryPosts(posts: BlogPost[]): BlogPost[] {
  const bySource = new Map<string, BlogPost>();
  for (const post of posts) {
    const current = bySource.get(post.sourceUrl);
    if (!current || (current.lang !== "en" && post.lang === "en"))
      bySource.set(post.sourceUrl, post);
  }
  return [...bySource.values()];
}

/** Full bodies for the native article reader. */
let overriddenSnapshot: BlogPost[] | undefined;

export async function getAllPosts(): Promise<BlogPost[]> {
  if (process.env.NODE_ENV === "test") return fetchPosts(true);
  overriddenSnapshot ??= reconcileTranslations(
    applySeoOverrides(generatedBlogPosts as BlogPost[]),
  );
  return overriddenSnapshot;
}

/**
 * Cards and metadata also use full bodies. Blogger's summary feed truncates the
 * authored <head> and can expose JSON-LD/authoring notes as the description.
 */
export async function getAllPostSummaries(): Promise<BlogPost[]> {
  return primaryPosts(await getAllPosts());
}

/**
 * Fetch only the newest Blogger sources needed by compact surfaces such as the
 * homepage. The limit is applied at the remote request, before full HTML
 * normalization, so a homepage request never processes the complete archive.
 */
export async function getLatestPostSummaries(
  limit: number,
): Promise<BlogPost[]> {
  if (!Number.isFinite(limit) || limit <= 0) return [];
  if (process.env.NODE_ENV === "test") {
    return primaryPosts(await fetchPosts(true, Math.ceil(limit))).slice(0, limit);
  }
  return primaryPosts(await getAllPosts()).slice(0, limit);
}

/**
 * Build-only entry point used by scripts/generate-blog-data.mjs. Production
 * pages never call Blogger; they read the generated JSON snapshot above.
 */
export async function fetchBloggerPostsForBuild(): Promise<BlogPost[]> {
  return fetchPosts(true);
}

let liveFallbackCache:
  | { expiresAt: number; posts: BlogPost[] }
  | undefined;
let liveFallbackRequest: Promise<BlogPost[]> | undefined;

function validRequestedSlug(slug: string): boolean {
  return (
    slug.length > 0 &&
    slug.length <= 160 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  );
}

/**
 * Read a small, short-lived slice of the public feed when a route is newer
 * than the generated snapshot. Both successful and empty responses are cached
 * so arbitrary missing URLs cannot make every request hit Blogger.
 */
async function getLiveFallbackPosts(): Promise<BlogPost[]> {
  const now = Date.now();
  if (liveFallbackCache && liveFallbackCache.expiresAt > now) {
    return liveFallbackCache.posts;
  }
  if (liveFallbackRequest) return liveFallbackRequest;

  liveFallbackRequest = fetchPosts(true, LIVE_FALLBACK_SOURCE_LIMIT)
    .then((fetched) => {
      const posts = reconcileTranslations(applySeoOverrides(fetched));
      liveFallbackCache = {
        expiresAt: Date.now() + LIVE_FALLBACK_TTL_MS,
        posts,
      };
      return posts;
    })
    .catch((error) => {
      // Blogger being slow or down must never turn an article URL into a 500.
      // Serve the snapshot only and retry after a short pause.
      console.error("Live blog fallback failed", error);
      liveFallbackCache = { expiresAt: Date.now() + 60_000, posts: [] };
      return [] as BlogPost[];
    })
    .finally(() => {
      liveFallbackRequest = undefined;
    });

  return liveFallbackRequest;
}

/**
 * Fetch a single post by slug. Snapshot hits stay local; a miss checks the
 * newest live Blogger entries so a just-published article never waits for the
 * scheduled deployment before its portfolio URL starts working.
 */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await getAllPosts();
  const snapshotPost = posts.find((post) => post.slug === slug);
  if (snapshotPost || !validRequestedSlug(slug)) return snapshotPost ?? null;

  const livePosts = await getLiveFallbackPosts();
  return livePosts.find((post) => post.slug === slug) ?? null;
}

/** Fetch once for a reader request, then derive the article and unique sidebars. */
export async function getBlogPageData(slug: string): Promise<{
  post: BlogPost | null;
  summaries: BlogPost[];
}> {
  const posts = await getAllPosts();
  const snapshotPost = posts.find((post) => post.slug === slug);
  if (snapshotPost || !validRequestedSlug(slug)) {
    return {
      post: snapshotPost ?? null,
      summaries: primaryPosts(posts),
    };
  }

  const livePosts = await getLiveFallbackPosts();
  return {
    post: livePosts.find((post) => post.slug === slug) ?? null,
    summaries: primaryPosts(sortAndMarkNewest([...livePosts, ...posts])),
  };
}

/**
 * Pick related posts for the reader page: same-tag matches first, then the most
 * recent others, always excluding the current post.
 */
export function getRelatedPosts(
  current: BlogPost,
  all: BlogPost[],
  limit = 3,
): BlogPost[] {
  const seenSources = new Set<string>();
  const others = all.filter((post) => {
    if (
      post.slug === current.slug ||
      post.sourceUrl === current.sourceUrl ||
      seenSources.has(post.sourceUrl)
    ) {
      return false;
    }
    seenSources.add(post.sourceUrl);
    return true;
  });
  const tagSet = new Set(current.tags.map((tag) => tag.toLowerCase()));

  const sameTag = others.filter((post) =>
    post.tags.some((tag) => tagSet.has(tag.toLowerCase())),
  );
  const rest = others.filter((post) => !sameTag.includes(post));

  return [...sameTag, ...rest].slice(0, limit);
}
