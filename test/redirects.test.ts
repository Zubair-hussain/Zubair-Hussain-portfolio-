// @vitest-environment node
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config.mjs';
import { middleware } from '../src/middleware';

describe('301 redirects for Google', () => {
  it('redirects old workers.dev URLs to zubairhussain.xyz with a 301 and keeps path + query', () => {
    const response = middleware(
      new NextRequest(
        'https://zubair-hussain-portfolio.detroonshah.workers.dev/blogs/some-post?lang=ur',
      ),
    );
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://zubairhussain.xyz/blogs/some-post?lang=ur',
    );
  });

  it('also redirects dotted files like sitemap.xml on workers.dev', () => {
    const response = middleware(
      new NextRequest('https://zubair-hussain-portfolio.detroonshah.workers.dev/sitemap.xml'),
    );
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://zubairhussain.xyz/sitemap.xml');
  });

  it('redirects www to the apex domain with one 301', () => {
    const response = middleware(new NextRequest('https://www.zubairhussain.xyz/blogs/a-post?x=1'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://zubairhussain.xyz/blogs/a-post?x=1');
  });

  it('redirects http to https on the canonical domain', () => {
    const response = middleware(new NextRequest('http://zubairhussain.xyz/blogs/a-post'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://zubairhussain.xyz/blogs/a-post');
  });

  it('does not redirect localhost over http', () => {
    const response = middleware(new NextRequest('http://localhost:3000/blogs'));
    expect(response.headers.get('location')).toBeNull();
  });

  it('does not redirect the canonical domain', () => {
    const response = middleware(new NextRequest('https://zubairhussain.xyz/blogs'));
    expect(response.status).toBe(200);
    expect(response.headers.get('location')).toBeNull();
  });

  it('redirects /blog and /blog/:slug to /blogs with status 301 (not 308)', () => {
    const list = middleware(new NextRequest('https://zubairhussain.xyz/blog'));
    expect(list.status).toBe(301);
    expect(list.headers.get('location')).toBe('https://zubairhussain.xyz/blogs');
    const slug = middleware(new NextRequest('https://zubairhussain.xyz/blog/a-post?x=1'));
    expect(slug.status).toBe(301);
    expect(slug.headers.get('location')).toBe('https://zubairhussain.xyz/blogs/a-post?x=1');
  });

  it('sends http + /blog/ to the final https /blogs/ URL in one hop', () => {
    const response = middleware(new NextRequest('http://zubairhussain.xyz/blog/a-post'));
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://zubairhussain.xyz/blogs/a-post');
  });

  it('sends www + /blog/ + renamed slug to the final URL in one hop', () => {
    const response = middleware(new NextRequest('https://www.zubairhussain.xyz/blog/cursor-origin-vs-github'));
    expect(response.headers.get('location')).toBe(
      'https://zubairhussain.xyz/blogs/cursor-origin-vs-github-git-hosting-2026',
    );
  });

  it('keeps localhost redirects on localhost', () => {
    const response = middleware(new NextRequest('http://localhost:3000/blog/a-post'));
    expect(response.headers.get('location')).toBe('http://localhost:3000/blogs/a-post');
  });

  it('leaves no /blog redirects in next.config.mjs (they ran before middleware and added a hop)', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    expect(redirects.some((r: { source: string }) => r.source.startsWith('/blog'))).toBe(false);
  });
});
