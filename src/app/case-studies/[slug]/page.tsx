import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";
import Navigation from "@/components/ui/Navigation";
import Footer from "@/components/ui/Footer";
import ThemeProvider from "@/components/ui/ThemeProvider";
import DeferredClientTools from "@/components/ui/DeferredClientTools";
import { getSiteUrl } from "@/lib/site-url";
import { jsonLd } from "@/lib/seo";
import { pageMetadata, resolvePageMeta } from "@/lib/page-meta";
import {
  CASE_STUDIES,
  CASE_STUDIES_INDEX_META,
  CASE_STUDIES_PATH,
  getCaseStudy,
  type Block,
  type CaseStudyImage,
} from "@/lib/case-studies";

export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = false;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return { title: "Case study not found", robots: { index: false } };
  const siteUrl = getSiteUrl();
  const metadata = pageMetadata(study.meta, {
    siteUrl,
    canonical: `${siteUrl}${CASE_STUDIES_PATH}/${study.slug}`,
    type: "article",
    imagePath: study.cover.png,
    imageAlt: study.cover.alt,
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
      section: "Case studies",
      tags: study.meta.keywords,
    },
  };
}

const muted = "text-[hsl(var(--muted-foreground))]";
const link = "text-[hsl(var(--primary))] underline underline-offset-4";

function Figure({ image, priority = false }: { image: CaseStudyImage; priority?: boolean }) {
  return (
    <figure className="my-8">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        priority={priority}
        unoptimized
        className="h-auto w-full rounded-2xl border border-[hsl(var(--border))]"
      />
      <figcaption className={`mt-3 text-sm ${muted}`}>{image.caption}</figcaption>
    </figure>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className={`mt-4 leading-relaxed ${muted}`}>{block.text}</p>;
    case "code":
      return (
        <pre className="mt-10 overflow-x-auto rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))] p-6 font-mono text-xl">
          <code>{block.text}</code>
        </pre>
      );
    case "insight":
      return (
        <p className="mt-8 rounded-2xl bg-[hsl(var(--muted))] p-6 font-display text-2xl font-light leading-snug">
          {block.text}
        </p>
      );
    case "figure":
      return <Figure image={block.image} />;
    case "questions":
      return (
        <ol className="mt-6 list-decimal space-y-5 pl-6 marker:font-mono marker:text-[hsl(var(--primary))]">
          {block.items.map((item) => (
            <li key={item.question} className="pl-2">
              <strong className="font-semibold">{item.question}</strong>
              <span className={`mt-1 block leading-relaxed ${muted}`}>{item.why}</span>
            </li>
          ))}
        </ol>
      );
    case "scores":
      return (
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {block.items.map((p) => (
            <li key={p.name} className="rounded-2xl border border-[hsl(var(--border))] p-5">
              <h3 className={p.name === "return False" ? "font-mono text-base" : "font-body text-base font-semibold"}>{p.name}</h3>
              <p className={`mt-1 text-sm ${muted}`}>{p.rule}</p>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ["F1 score", p.f1],
                  ["Accuracy", p.accuracy],
                  ["Caught", p.caught.toLocaleString("en-US")],
                  ["Missed", p.missed.toLocaleString("en-US")],
                  ["False alarms", p.falseAlarms.toLocaleString("en-US")],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className={muted}>{label}</dt>
                    <dd className="font-semibold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      );
    case "links":
      return (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {block.items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[hsl(var(--border))] px-5 py-4 text-sm font-semibold transition-colors hover:border-[hsl(var(--primary))]"
              >
                {item.label} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      );
  }
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${CASE_STUDIES_PATH}/${study.slug}`;
  const meta = resolvePageMeta(study.meta);
  const index = resolvePageMeta(CASE_STUDIES_INDEX_META);
  const person = { "@id": `${siteUrl}/#person` };
  const figures = study.sections.flatMap((s) => s.blocks).flatMap((b) => (b.type === "figure" ? [b.image] : []));

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${canonical}#article`,
        url: canonical,
        mainEntityOfPage: canonical,
        headline: meta.title,
        alternativeHeadline: meta.seoTitle,
        description: meta.seoDescription,
        abstract: study.summary,
        image: [
          `${siteUrl}${study.cover.png}`,
          ...figures.map((image) => ({
            "@type": "ImageObject",
            contentUrl: `${siteUrl}${image.src}`,
            caption: image.caption,
            description: image.alt,
            width: image.width,
            height: image.height,
          })),
        ],
        inLanguage: "en",
        datePublished: study.published,
        dateModified: study.updated,
        author: person,
        publisher: person,
        isPartOf: { "@id": `${siteUrl}${CASE_STUDIES_PATH}#webpage` },
        about: [{ "@id": `${canonical}#dataset` }, { "@id": `${canonical}#code` }],
        keywords: study.meta.keywords.join(", "),
        articleSection: "Case studies",
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "Dataset",
        "@id": `${canonical}#dataset`,
        name: study.dataset.name,
        description: study.dataset.description,
        url: study.dataset.url,
        sameAs: study.dataset.sameAs,
        license: study.dataset.license,
        dateCreated: study.dataset.created,
        isAccessibleForFree: true,
        creator: person,
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${canonical}#code`,
        name: study.code.name,
        codeRepository: study.code.url,
        programmingLanguage: study.code.language,
        author: person,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: index.breadcrumb, item: `${siteUrl}${CASE_STUDIES_PATH}` },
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
          <nav aria-label="Breadcrumb" className={`text-xs font-mono uppercase tracking-widest ${muted}`}>
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-[hsl(var(--primary))]">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={CASE_STUDIES_PATH} className="hover:text-[hsl(var(--primary))]">{index.breadcrumb}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[hsl(var(--foreground))]">{meta.breadcrumb}</li>
            </ol>
          </nav>

          <article className="mt-10 max-w-3xl">
            <header>
              <p className="text-sm font-mono text-[hsl(var(--primary))]">{study.area}</p>
              <h1 className="mt-4 text-balance font-display text-4xl font-light leading-tight sm:text-6xl">{meta.title}</h1>
              <p className={`mt-6 text-lg leading-relaxed ${muted}`}>{study.summary}</p>
              <p className={`mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono ${muted}`}>
                <span>By Zubair Hussain</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={12} aria-hidden="true" />
                  <time dateTime={study.published}>{study.published}</time>
                </span>
              </p>
            </header>

            <Figure image={study.cover} priority />

            <dl className="mt-10 divide-y divide-[hsl(var(--border))] border-y border-[hsl(var(--border))]">
              {study.facts.map((fact) => (
                <div key={fact.label} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]">
                  <dt className={`text-sm ${muted}`}>{fact.label}</dt>
                  <dd className="text-sm leading-relaxed">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="key-insights" className="glass mt-10 rounded-2xl p-6 sm:p-8">
              <h2 id="key-insights" className="font-display text-3xl font-light">Key insights</h2>
              <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed marker:text-[hsl(var(--primary))]">
                {study.insights.map((insight) => <li key={insight}>{insight}</li>)}
              </ul>
            </section>

            {study.intro.map((block, i) => <BlockView key={i} block={block} />)}

            {study.sections.map((section) => (
              <section key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id} className="mt-14 scroll-mt-28 font-display text-3xl font-light sm:text-4xl">
                  {section.heading}
                </h2>
                {section.blocks.map((block, i) => <BlockView key={i} block={block} />)}
              </section>
            ))}

            <p className={`mt-8 leading-relaxed ${muted}`}>
              Related research: <Link href={study.related.href} className={link}>{study.related.label}</Link>
            </p>

            <section aria-labelledby="work-with-me" className="glass mt-14 rounded-2xl p-6 sm:p-8">
              <h2 id="work-with-me" className="font-display text-3xl font-light">Not sure you can trust an AI feature?</h2>
              <p className={`mt-3 leading-relaxed ${muted}`}>
                I build AI features and web apps for founders. If you have one you’re not sure you can
                trust, or one you want built, book a call.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="rounded-full bg-[hsl(var(--primary))] px-5 py-2 text-sm font-semibold text-[hsl(var(--primary-foreground))]"
                >
                  Book a free call
                </Link>
                <Link
                  href="/web-development-services"
                  className="rounded-full border border-[hsl(var(--border))] px-5 py-2 text-sm font-semibold"
                >
                  Web and AI development services
                </Link>
              </div>
            </section>

            <Link
              href={CASE_STUDIES_PATH}
              className={`mt-12 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest hover:text-[hsl(var(--primary))] ${muted}`}
            >
              <ArrowLeft size={14} aria-hidden="true" /> All case studies
            </Link>
          </article>
        </div>
      </main>
      <Footer />
      <DeferredClientTools />
    </ThemeProvider>
  );
}
