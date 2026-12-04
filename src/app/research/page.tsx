import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navigation from "@/components/ui/Navigation";
import Footer from "@/components/ui/Footer";
import ThemeProvider from "@/components/ui/ThemeProvider";
import DeferredClientTools from "@/components/ui/DeferredClientTools";
import { getSiteUrl } from "@/lib/site-url";
import { jsonLd } from "@/lib/seo";
import { breadcrumbLd, pageMetadata, resolvePageMeta } from "@/lib/page-meta";
import { RESEARCH, RESEARCH_INDEX_META, RESEARCH_PATH } from "@/lib/research";

export const dynamic = "force-static";
export const revalidate = false;

const META = resolvePageMeta(RESEARCH_INDEX_META);

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return pageMetadata(RESEARCH_INDEX_META, {
    siteUrl,
    canonical: `${siteUrl}${RESEARCH_PATH}`,
    imagePath: RESEARCH[0].image.png,
    imageAlt: RESEARCH[0].image.alt,
  });
}

export default function ResearchIndexPage() {
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${RESEARCH_PATH}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: META.seoTitle,
        alternativeHeadline: META.ogTitle,
        description: META.seoDescription,
        inLanguage: "en",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#person` },
        author: { "@id": `${siteUrl}/#person` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
        hasPart: RESEARCH.map((study) => ({ "@id": `${siteUrl}${RESEARCH_PATH}/${study.slug}#article` })),
      },
      breadcrumbLd(RESEARCH_INDEX_META, siteUrl, canonical),
    ],
  };

  return (
    <ThemeProvider>
      <Navigation />
      <main id="main-content" className="section-padding relative min-h-screen overflow-hidden">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
        <div className="container-custom">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--primary))]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to portfolio
          </Link>

          <header className="mt-10 max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.3em] text-[hsl(var(--primary))]">Research</p>
            <h1 className="mt-4 font-display text-5xl font-light sm:text-7xl">{META.title}</h1>
            <p className="mt-5 text-[hsl(var(--muted-foreground))]">
              Reproducible experiments on problems I hit while building client projects. Each study
              publishes its method and test cases first. Results, including the ones that go badly,
              are added only once they have been measured.
            </p>
          </header>

          <div className="mt-10 grid min-w-0 gap-6 sm:mt-14 lg:grid-cols-3">
            {RESEARCH.map((study) => (
              <article key={study.slug} className="glass glass-hover flex min-w-0 flex-col overflow-hidden rounded-2xl">
                <Image
                  src={study.image.src}
                  alt={study.image.alt}
                  width={study.image.width}
                  height={study.image.height}
                  className="h-auto w-full"
                  unoptimized
                />
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-mono uppercase tracking-widest text-[hsl(var(--primary))]">
                    {study.code} · {study.status}
                  </p>
                  <p className="mt-2 text-xs font-mono text-[hsl(var(--muted-foreground))]">{study.area}</p>
                  <h2 className="mt-4 break-words font-display text-2xl font-light leading-snug">{study.meta.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{study.question}</p>
                  <Link
                    href={`${RESEARCH_PATH}/${study.slug}`}
                    className="mt-auto flex items-center gap-2 border-t border-[hsl(var(--border))] pt-5 text-xs font-mono uppercase tracking-widest text-[hsl(var(--primary))]"
                  >
                    Read the study plan <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <DeferredClientTools />
    </ThemeProvider>
  );
}
