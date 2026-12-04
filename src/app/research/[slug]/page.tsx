import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import Navigation from "@/components/ui/Navigation";
import Footer from "@/components/ui/Footer";
import ThemeProvider from "@/components/ui/ThemeProvider";
import DeferredClientTools from "@/components/ui/DeferredClientTools";
import { getSiteUrl } from "@/lib/site-url";
import { jsonLd } from "@/lib/seo";
import { pageMetadata, resolvePageMeta } from "@/lib/page-meta";
import { RESEARCH, RESEARCH_INDEX_META, RESEARCH_PATH, getStudy } from "@/lib/research";

export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return RESEARCH.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getStudy(slug);
  if (!study) return { title: "Study not found", robots: { index: false } };
  const siteUrl = getSiteUrl();
  const metadata = pageMetadata(study.meta, {
    siteUrl,
    canonical: `${siteUrl}${RESEARCH_PATH}/${study.slug}`,
    type: "article",
    imagePath: study.image.png,
    imageAlt: study.image.alt,
  });
  return {
    ...metadata,
    authors: [{ name: "Zubair Hussain", url: siteUrl }],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: study.published,
      modifiedTime: study.updated,
      authors: [siteUrl],
      section: "Research",
      tags: study.meta.keywords,
    },
  };
}

const h2 = "mt-12 font-display text-3xl font-light";
const body = "mt-4 space-y-4 text-base leading-relaxed text-[hsl(var(--muted-foreground))]";

export default async function StudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getStudy(slug);
  if (!study) notFound();

  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${RESEARCH_PATH}/${study.slug}`;
  const meta = resolvePageMeta(study.meta);
  const index = resolvePageMeta(RESEARCH_INDEX_META);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${canonical}#article`,
        url: canonical,
        mainEntityOfPage: canonical,
        headline: meta.seoTitle,
        alternativeHeadline: meta.title,
        description: meta.seoDescription,
        abstract: study.abstract,
        image: `${siteUrl}${study.image.png}`,
        inLanguage: "en",
        datePublished: study.published,
        dateModified: study.updated,
        author: { "@id": `${siteUrl}/#person` },
        publisher: { "@id": `${siteUrl}/#person` },
        isPartOf: { "@id": `${siteUrl}${RESEARCH_PATH}#webpage` },
        keywords: study.meta.keywords.join(", "),
        articleSection: "Research",
        creativeWorkStatus: study.status,
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: index.breadcrumb, item: `${siteUrl}${RESEARCH_PATH}` },
          { "@type": "ListItem", position: 3, name: meta.breadcrumb, item: canonical },
        ],
      },
    ],
  };

  return (
    <ThemeProvider>
      <Navigation />
      <main id="main-content" className="section-padding relative min-h-screen overflow-hidden">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
        <div className="container-custom">
          <nav aria-label="Breadcrumb" className="text-xs font-mono uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-[hsl(var(--primary))]">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={RESEARCH_PATH} className="hover:text-[hsl(var(--primary))]">{index.breadcrumb}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[hsl(var(--foreground))]">{meta.breadcrumb}</li>
            </ol>
          </nav>

          <article className="mt-10 max-w-3xl">
            <header>
              <p className="text-xs font-mono uppercase tracking-[0.3em] text-[hsl(var(--primary))]">
                {study.code} · {study.area}
              </p>
              <h1 className="mt-4 font-display text-4xl font-light leading-tight sm:text-6xl">{meta.title}</h1>
              <p className="mt-5 flex flex-wrap items-center gap-3 text-xs font-mono text-[hsl(var(--muted-foreground))]">
                <span className="rounded-full border border-[hsl(var(--primary))] px-3 py-1 text-[hsl(var(--primary))]">
                  Status: {study.status}
                </span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={12} aria-hidden="true" />
                  Plan published <time dateTime={study.published}>{study.published}</time>
                </span>
                <span>By Zubair Hussain</span>
              </p>
            </header>

            <figure className="mt-10">
              <Image
                src={study.image.src}
                alt={study.image.alt}
                width={study.image.width}
                height={study.image.height}
                priority
                unoptimized
                className="h-auto w-full rounded-2xl border border-[hsl(var(--border))]"
              />
              <figcaption className="mt-3 text-center text-xs text-[hsl(var(--muted-foreground))]">
                Experiment design. No results are shown until they have been measured.
              </figcaption>
            </figure>

            <h2 className={h2}>The question</h2>
            <div className={body}><p className="text-[hsl(var(--foreground))]">{study.question}</p></div>

            <h2 className={h2}>Abstract</h2>
            <div className={body}><p>{study.abstract}</p></div>

            <h2 className={h2}>Hypothesis</h2>
            <div className={body}><p>{study.hypothesis}</p></div>

            <h2 className={h2}>Experimental setup</h2>
            <ul className={`${body} list-disc pl-5`}>
              {study.setup.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h2 className={h2}>Method</h2>
            <ol className={`${body} list-decimal pl-5`}>
              {study.method.map((item) => <li key={item}>{item}</li>)}
            </ol>

            <h2 className={h2}>Test cases</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[hsl(var(--border))]">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-[hsl(var(--muted))]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-mono text-xs">ID</th>
                    <th scope="col" className="px-4 py-3">Experiment</th>
                    <th scope="col" className="px-4 py-3">Measurement</th>
                    <th scope="col" className="px-4 py-3">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {study.testCases.map((tc) => (
                    <tr key={tc.id} className="border-t border-[hsl(var(--border))]">
                      <td className="px-4 py-3 font-mono text-xs">{tc.id}</td>
                      <td className="px-4 py-3">{tc.experiment}</td>
                      <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">{tc.measurement}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">Pending</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className={h2}>Results</h2>
            <div className={body}>
              {study.results.length ? (
                study.results.map((r) => <p key={r}>{r}</p>)
              ) : (
                <p>
                  Not measured yet. Results, the raw data as CSV and the source code will be
                  published here once the experiment has run, including any test case that fails.
                </p>
              )}
            </div>

            <section className="glass mt-14 rounded-2xl p-6 sm:p-8">
              <p className="text-xs font-mono uppercase tracking-[0.3em] text-[hsl(var(--primary))]">Work with me</p>
              <h2 className="mt-3 font-display text-2xl font-light">Schedule a technical consultation</h2>
              <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                Facing the same problem in your own product? I can run the same tests on your stack and
                fix what they find.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {study.services.map((s, i) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className={
                      i === study.services.length - 1
                        ? "rounded-full bg-[hsl(var(--primary))] px-5 py-2 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
                        : "rounded-full border border-[hsl(var(--border))] px-5 py-2 text-sm font-semibold"
                    }
                  >
                    {s.label}
                  </Link>
                ))}
              </div>
            </section>

            <Link
              href={RESEARCH_PATH}
              className="mt-12 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> All research
            </Link>
          </article>
        </div>
      </main>
      <Footer />
      <DeferredClientTools />
    </ThemeProvider>
  );
}
