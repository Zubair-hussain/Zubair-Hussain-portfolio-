import type { Metadata } from 'next';

/**
 * Four titles and four descriptions per page, the same fields Blogger posts use
 * (TITLE / SEO_TITLE / OG_TITLE / TWITTER_TITLE and EXCERPT / SEO_DESCRIPTION /
 * OG_DESCRIPTION / TWITTER_DESCRIPTION).
 *
 * Fallback chains, so a page can never ship without a title or description:
 *   title -> seoTitle -> ogTitle -> twitterTitle
 *   seoDescription -> ogDescription -> twitterDescription, and excerpt -> seoDescription
 *   breadcrumb -> title
 *
 * `title` is the visible H1 / page name, and `breadcrumb` is what the
 * BreadcrumbList shows, so the JSON-LD matches what people see on the page.
 */
export interface PageMeta {
  title: string;
  breadcrumb?: string;
  /** Full <title>, brand included; rendered as-is (no layout template). Aim for <= 60 chars. */
  seoTitle?: string;
  ogTitle?: string;
  twitterTitle?: string;
  /** Short card text (ai.json, listings). */
  excerpt?: string;
  /** Google/Bing snippet. Aim for 120-158 chars. */
  seoDescription: string;
  ogDescription?: string;
  twitterDescription?: string;
  keywords: string[];
}

export type ResolvedPageMeta = Required<PageMeta>;

export function resolvePageMeta(meta: PageMeta): ResolvedPageMeta {
  const seoTitle = meta.seoTitle || `${meta.title} | Zubair Hussain`;
  const ogTitle = meta.ogTitle || seoTitle;
  const ogDescription = meta.ogDescription || meta.seoDescription;
  return {
    ...meta,
    breadcrumb: meta.breadcrumb || meta.title,
    seoTitle,
    ogTitle,
    twitterTitle: meta.twitterTitle || ogTitle,
    excerpt: meta.excerpt || meta.seoDescription,
    ogDescription,
    twitterDescription: meta.twitterDescription || ogDescription,
  };
}

/** Next.js Metadata for a page from its PageMeta. */
export function pageMetadata(
  meta: PageMeta,
  {
    siteUrl,
    canonical,
    type = 'website',
    imageAlt,
    imagePath = '/opengraph-image',
  }: { siteUrl: string; canonical: string; type?: 'website' | 'profile' | 'article'; imageAlt?: string; imagePath?: string },
): Metadata {
  const m = resolvePageMeta(meta);
  const images = [{ url: `${siteUrl}${imagePath}`, width: 1200, height: 630, alt: imageAlt || m.ogTitle }];
  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: m.seoTitle },
    description: m.seoDescription,
    keywords: m.keywords,
    alternates: { canonical },
    openGraph: { type, url: canonical, title: m.ogTitle, description: m.ogDescription, siteName: 'Zubair Hussain Portfolio', locale: 'en_US', images },
    twitter: { card: 'summary_large_image', title: m.twitterTitle, description: m.twitterDescription, images },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  };
}

/** Home > page breadcrumb whose last name matches the page's visible name. */
export function breadcrumbLd(meta: PageMeta, siteUrl: string, canonical: string) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonical}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: resolvePageMeta(meta).breadcrumb, item: canonical },
    ],
  };
}

export const HOME_META: PageMeta = {
  title: 'Zubair Hussain',
  breadcrumb: 'Home',
  seoTitle: 'Zubair Hussain: Next.js Developer, Video Editor & Designer',
  ogTitle: 'Hire Zubair Hussain: Websites, Apps, AI Chatbots and Video',
  twitterTitle: 'Next.js Sites, AI Chatbots and Video Edits by Zubair Hussain',
  excerpt: 'Full-stack developer, video editor and designer in Hyderabad, Pakistan.',
  seoDescription:
    'Full-stack developer in Hyderabad, Pakistan. Fast Next.js websites, React Native apps and AI chatbots, plus video editing and design. Book a free call.',
  ogDescription:
    'See real projects, reviews and prices for websites, mobile apps, AI chatbots, video editing and design. Based in Pakistan, working with clients worldwide.',
  twitterDescription:
    'Next.js websites, React Native apps, AI chatbots and video edits. See the work and the prices, then book a free call.',
  keywords: [
    'Zubair Hussain',
    'Syed Zubair Hussain Shah',
    'zubairhussain.xyz',
    'hire Next.js developer',
    'freelance full stack developer Pakistan',
    'Next.js developer Pakistan',
    'web developer Hyderabad Pakistan',
    'React Native developer',
    'AI chatbot developer',
    'AI integration for websites',
    'website development services',
    'video editor Hyderabad Pakistan',
    'graphic designer Hyderabad Pakistan',
    'UI/UX designer',
    'Zubair Hussain portfolio',
  ],
};

export const BLOG_META: PageMeta = {
  title: 'Articles',
  seoTitle: 'Next.js, Web Security & AI Guides | Zubair Hussain Blog',
  ogTitle: 'Hands-On Next.js, Security and AI Guides, Tested on Real Sites',
  twitterTitle: 'Real Code, Real Test Results: Next.js, Security and AI Guides',
  excerpt: 'Guides, fixes and tech news explained by full-stack developer Zubair Hussain.',
  seoDescription:
    'Step-by-step Next.js, React Native, web security and AI guides with real code and test results from full-stack developer Zubair Hussain. Read the latest.',
  ogDescription:
    'Guides from real projects: post-quantum TLS checks, Next.js SEO fixes, new AI models explained and React Native tips, with the code included.',
  twitterDescription:
    'Next.js, security and AI guides from a developer who ships client sites. Every guide shows the code and the results.',
  keywords: [
    'Zubair Hussain blog',
    'Next.js tutorials',
    'Next.js SEO guide',
    'web security guide',
    'post-quantum TLS',
    'React Native tutorials',
    'AI models explained',
    'new AI models 2026',
    'full-stack development blog',
    'Cloudflare Workers Next.js',
    'tech news explained',
  ],
};

export const PRIVACY_META: PageMeta = {
  title: 'Privacy & Cookie Policy',
  seoTitle: 'Privacy & Cookie Policy | Zubair Hussain',
  seoDescription:
    'How zubairhussain.xyz collects, uses and protects personal data and cookies, including your rights under GDPR, UK GDPR, CCPA/CPRA and other privacy laws.',
  twitterDescription: 'What data zubairhussain.xyz collects, why, and how to ask for it to be deleted.',
  keywords: ['zubairhussain.xyz privacy policy', 'cookie policy', 'GDPR', 'CCPA'],
};

/** Service pages, keyed by path. Breadcrumb names match each page's visible eyebrow. */
export const SERVICE_META: Record<string, PageMeta> = {
  '/web-development-services': {
    title: 'Web Development Services',
    seoTitle: 'Web Development Services in Pakistan | Zubair Hussain',
    ogTitle: 'Next.js Websites Built for Speed, SEO and Security',
    twitterTitle: 'Need a Fast Website? Next.js Sites with SEO and Security Included',
    excerpt: 'Next.js websites, web apps, mobile apps and AI chatbots.',
    seoDescription:
      'Hire Zubair Hussain, a web developer in Hyderabad, Pakistan. Fast Next.js websites, web apps, mobile apps and AI chatbots, built for SEO. Book a free call.',
    ogDescription:
      'Next.js websites and web apps with SEO, security headers and CI checks from day one. React Native apps and AI chatbots too. Clients worldwide.',
    twitterDescription:
      'Fast Next.js sites, React Native apps and AI chatbots, with SEO and security checks built in from day one. Book a free call.',
    keywords: [
      'web development services',
      'web developer Hyderabad Pakistan',
      'hire Next.js developer',
      'Next.js development services',
      'freelance web developer Pakistan',
      'React Native app development',
      'AI chatbot development',
      'SEO-friendly website development',
      'website for small business',
      'full stack developer for hire',
    ],
  },
  '/video-editing-services': {
    title: 'Video Editing Services',
    seoTitle: 'Video Editing Services in Pakistan | Zubair Hussain',
    ogTitle: 'YouTube, Reels and TikTok Edits That Keep People Watching',
    twitterTitle: 'Video Edits for YouTube, Reels and TikTok, with Sound and Color',
    excerpt: 'YouTube, Reels, TikTok, podcast and ad editing.',
    seoDescription:
      'Hire Zubair Hussain, a video editor in Hyderabad, Pakistan. YouTube, Reels, TikTok and ad editing with sound design and color grading. Get a custom quote.',
    ogDescription:
      'Long-form YouTube edits, short-form Reels and TikToks, podcast clips and ads, with sound design and color grading. See the latest uploads.',
    twitterDescription:
      'YouTube, Reels, TikTok and podcast edits with sound design and color grading. Send your footage and get a custom quote.',
    keywords: [
      'video editing services',
      'video editor Hyderabad Pakistan',
      'video editor for hire',
      'YouTube video editing',
      'Reels editing service',
      'TikTok video editor',
      'short-form video editing',
      'podcast clip editing',
      'commercial ad editing',
      'color grading services',
      'freelance video editor Pakistan',
    ],
  },
  '/graphic-design-services': {
    title: 'Graphic Design Services',
    seoTitle: 'Graphic Design & UI/UX Services | Zubair Hussain',
    ogTitle: 'Logos, Brand Identity and UI/UX Design That Gets Noticed',
    twitterTitle: 'Logos, Thumbnails and UI/UX Design, Plans from $5',
    excerpt: 'Logos, brand identity, social media creatives, thumbnails and UI/UX.',
    seoDescription:
      'Graphic designer in Hyderabad, Pakistan: logo design, brand identity, social media creatives, YouTube thumbnails and UI/UX design. Plans from $5. Book a call.',
    ogDescription:
      'Logo and brand identity design, social media creatives, YouTube thumbnails and UI/UX for websites and apps. Plans from $5, clients worldwide.',
    twitterDescription:
      'Logos, brand kits, social posts, YouTube thumbnails and UI/UX design. Plans start at $5.',
    keywords: [
      'graphic design services',
      'graphic designer Hyderabad Pakistan',
      'logo design service',
      'brand identity design',
      'YouTube thumbnail design',
      'social media post design',
      'UI/UX design services',
      'Figma UI design',
      'freelance graphic designer Pakistan',
      'affordable logo design',
    ],
  },
};
