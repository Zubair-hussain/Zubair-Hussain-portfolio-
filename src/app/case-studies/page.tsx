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
import { CASE_STUDIES, CASE_STUDIES_INDEX_META, CASE_STUDIES_PATH } from "@/lib/case-studies";

export const dynamic = "force-static";
export const revalidate = false;

const META = resolvePageMeta(CASE_STUDIES_INDEX_META);

export function generateMetadata(): Metadata {
  const siteUrl = getSiteUrl();
  return pageMetadata(CASE_STUDIES_INDEX_META, {
    siteUrl,
    canonical: `${siteUrl}${CASE_STUDIES_PATH}`,
    imagePath: CASE_STUDIES[0].cover.png,
    imageAlt: CASE_STUDIES[0].cover.alt,
  });
}

export default function CaseStudiesIndexPage() {
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${CASE_STUDIES_PATH}`;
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
        hasPart: CASE_STUDIES.map((study) => ({ "@id": `${canonical}/${study.slug}#article` })),
      },
      breadcrumbLd(CASE_STUDIES_INDEX_META, siteUrl, canonical),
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
            <h1 className="font-display text-5xl font-light sm:text-7xl">{META.title}</h1>
            <p className="mt-5 text-[hsl(var(--muted-foreground))]">
              Finished AI work, written for founders. Each one shows what the model caught, what it
              missed, how many false alarms it raised and where it lost.
            </p>
          </header>

          <div className="mt-10 grid min-w-0 gap-6 sm:mt-14">
            {CASE_STUDIES.map((study) => (
              <article
                key={study.slug}
                className="glass glass-hover relative grid min-w-0 overflow-hidden rounded-2xl lg:grid-cols-2"
              >
                <Image
                  src={study.cover.src}
                  alt={study.cover.alt}
                  width={study.cover.width}
                  height={study.cover.height}
                  className="h-auto w-full self-center"
                  priority
                  unoptimized
                />
                <div className="flex flex-col p-6 sm:p-8">
                  <p className="text-xs font-mono text-[hsl(var(--primary))]">{study.area}</p>
                  <h2 className="mt-4 break-words font-display text-3xl font-light leading-snug">
                    <Link
                      href={`${CASE_STUDIES_PATH}/${study.slug}`}
                      className="after:absolute after:inset-0 hover:text-[hsl(var(--primary))]"
                    >
                      {study.meta.title}
                    </Link>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">{study.summary}</p>
                  <span
                    aria-hidden="true"
                    className="mt-auto flex items-center gap-2 pt-6 text-xs font-mono uppercase tracking-widest text-[hsl(var(--primary))]"
                  >
                    Read the case study <ArrowUpRight size={13} />
                  </span>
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
