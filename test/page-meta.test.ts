// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  BLOG_META,
  HOME_META,
  PRIVACY_META,
  SERVICE_META,
  breadcrumbLd,
  resolvePageMeta,
  type PageMeta,
} from '../src/lib/page-meta';
import { GRAPHIC_DESIGN, VIDEO_EDITING, WEB_DEVELOPMENT } from '../src/lib/creative-services';
import { RESEARCH, RESEARCH_INDEX_META } from '../src/lib/research';
import { CASE_STUDIES, CASE_STUDIES_INDEX_META } from '../src/lib/case-studies';

const ALL: Array<[string, PageMeta]> = [
  ['home', HOME_META],
  ['blogs', BLOG_META],
  ['privacy', PRIVACY_META],
  ...Object.entries(SERVICE_META),
  ['research', RESEARCH_INDEX_META],
  ...RESEARCH.map((s): [string, PageMeta] => [s.slug, s.meta]),
  ['case-studies', CASE_STUDIES_INDEX_META],
  ...CASE_STUDIES.map((s): [string, PageMeta] => [s.slug, s.meta]),
];

describe('research studies', () => {
  it('publish no results until they are measured', () => {
    for (const s of RESEARCH) if (s.status === 'Planned') expect(s.results).toEqual([]);
  });
});

describe('page meta: 4 titles + 4 descriptions with fallbacks', () => {
  it.each(ALL)('%s fits search and social limits', (_, meta) => {
    const m = resolvePageMeta(meta);
    expect(m.seoTitle.length).toBeLessThanOrEqual(60);
    expect(m.ogTitle.length).toBeLessThanOrEqual(75);
    expect(m.twitterTitle.length).toBeLessThanOrEqual(75);
    expect(m.seoDescription.length).toBeGreaterThanOrEqual(100);
    expect(m.seoDescription.length).toBeLessThanOrEqual(158);
    expect(m.ogDescription.length).toBeLessThanOrEqual(200);
    expect(m.twitterDescription.length).toBeLessThanOrEqual(200);
    expect(m.keywords.length).toBeGreaterThan(0);
  });

  it('falls back down the chain when fields are missing', () => {
    const m = resolvePageMeta({ title: 'Page', seoDescription: 'Desc', keywords: ['k'] });
    expect(m.seoTitle).toBe('Page | Zubair Hussain');
    expect(m.ogTitle).toBe(m.seoTitle);
    expect(m.twitterTitle).toBe(m.ogTitle);
    expect(m.ogDescription).toBe('Desc');
    expect(m.twitterDescription).toBe('Desc');
    expect(m.excerpt).toBe('Desc');
    expect(m.breadcrumb).toBe('Page');
  });

  it('twitter falls back to og, not straight to seo', () => {
    const m = resolvePageMeta({ title: 'P', ogTitle: 'OG', seoDescription: 'S', ogDescription: 'OGD', keywords: [] });
    expect(m.twitterTitle).toBe('OG');
    expect(m.twitterDescription).toBe('OGD');
  });
});

describe('breadcrumbs match the visible page names', () => {
  it.each([WEB_DEVELOPMENT, VIDEO_EDITING, GRAPHIC_DESIGN])('$path uses its eyebrow', (service) => {
    const ld = breadcrumbLd(SERVICE_META[service.path], 'https://zubairhussain.xyz', `https://zubairhussain.xyz${service.path}`);
    expect(ld.itemListElement[1].name).toBe(service.eyebrow);
  });

  it('blog index breadcrumb matches its H1 "Articles"', () => {
    expect(resolvePageMeta(BLOG_META).breadcrumb).toBe('Articles');
  });

  it('privacy breadcrumb matches its H1', () => {
    expect(resolvePageMeta(PRIVACY_META).breadcrumb).toBe('Privacy & Cookie Policy');
  });
});
