import type { PageMeta } from '@/lib/page-meta';

/**
 * Engineering Research & Benchmarks.
 *
 * Every study here is a published PLAN: hypothesis, setup and test cases.
 * Results are added only after they are measured. Never put a number in
 * `results` that was not produced by the experiment, including failures.
 */

export interface TestCase {
  id: string;
  experiment: string;
  measurement: string;
}

export interface ResearchStudy {
  code: string;
  slug: string;
  area: string;
  status: 'Planned' | 'Running' | 'Published';
  /** ISO date the plan was published. */
  published: string;
  /** ISO date of the last change to the page. */
  updated: string;
  meta: PageMeta;
  question: string;
  abstract: string;
  hypothesis: string;
  setup: string[];
  method: string[];
  testCases: TestCase[];
  /** Filled in only with measured results. */
  results: string[];
  image: { src: string; png: string; alt: string; width: number; height: number };
  services: Array<{ href: string; label: string }>;
}

const WEB = { href: '/web-development-services', label: 'Web development services' };

export const RESEARCH_PATH = '/research';

export const RESEARCH_INDEX_META: PageMeta = {
  title: 'Engineering Research & Benchmarks',
  breadcrumb: 'Research',
  seoTitle: 'Engineering Research & Benchmarks | Zubair Hussain',
  ogTitle: 'Open Engineering Benchmarks: Next.js Indexing, On-Device AI, AI Agents',
  twitterTitle: '3 Open Benchmarks: Next.js SEO, On-Device AI and AI Agent Failures',
  excerpt: 'Reproducible experiments on Next.js indexing, on-device AI and AI agent reliability.',
  seoDescription:
    'Reproducible experiments by Zubair Hussain on Next.js indexing, on-device AI on Android and AI agent reliability. Methods and data published openly.',
  ogDescription:
    'Three open experiments with published methods and test cases: how Google indexes Next.js, running AI on budget Android phones, and why AI agents fail.',
  twitterDescription:
    'Next.js indexing, on-device AI and AI agent failure benchmarks. Methods are public now; results, including failures, get published as they come in.',
  keywords: [
    'engineering benchmarks',
    'Next.js SEO research',
    'on-device AI benchmark',
    'AI agent reliability benchmark',
    'reproducible software experiments',
    'Zubair Hussain research',
  ],
};

export const RESEARCH: ResearchStudy[] = [
  {
    code: 'ZH-RESEARCH-001',
    slug: 'nextjs-google-indexing-benchmark',
    area: 'Full-stack engineering · Technical SEO',
    status: 'Planned',
    published: '2026-12-04',
    updated: '2026-12-04',
    meta: {
      title: 'Next.js SSR vs CSR vs SSG: A Real Google Indexing Experiment',
      breadcrumb: 'Next.js indexing benchmark',
      seoTitle: 'Next.js SSR vs CSR vs SSG: Google Indexing Experiment',
      ogTitle: 'Why Do Correct Next.js Sites Stay Unindexed? An 80-Page Experiment',
      twitterTitle: 'SSR vs CSR vs SSG vs ISR: Which Next.js Pages Does Google Index?',
      excerpt: 'An 80-page experiment comparing how Google crawls, renders and indexes each Next.js rendering strategy.',
      seoDescription:
        'An open experiment: 80 Next.js pages built with SSR, CSR, SSG and ISR, tracked in Search Console for indexing speed, rendering and AI search visibility.',
      ogDescription:
        'My own site had a valid sitemap, robots.txt and 200 responses, and still lost its impressions. This experiment tests why, one rendering strategy at a time.',
      twitterDescription:
        '80 pages, 4 rendering strategies, 10 test cases, Cloudflare in front. Method is public now; Search Console results follow.',
      keywords: [
        'Next.js SEO 2027',
        'Next.js not indexing on Google',
        'SSR vs CSR SEO',
        'Next.js SSG vs ISR SEO',
        'Cloudflare Googlebot 403',
        'React indexing issues',
        'Google AI search optimization',
        'Next.js rendering benchmark',
      ],
    },
    question:
      'Why do some modern websites stay unindexed even when their sitemap, robots.txt and HTTP responses look correct?',
    abstract:
      'This started with my own portfolio. In late 2026 zubairhussain.xyz had a valid sitemap, an open robots.txt, 200 responses for Googlebot and every AI crawler, and its impressions still faded within two weeks. Duplicate www, http and /blog/ URLs turned out to be part of the cause. This experiment separates the remaining variables: the same content, published with four Next.js rendering strategies behind the same Cloudflare setup, measured in Search Console.',
    hypothesis:
      'Pages whose full content is in the first HTML response (SSR, SSG, ISR) get discovered and indexed faster than client-rendered pages, and Cloudflare security settings, not rendering, are the most common reason a correct page is never crawled.',
    setup: [
      '80 genuinely useful pages: 20 each for server-side rendering, client-side rendering, static generation and incremental static regeneration.',
      'Content quality, length and internal links are matched across the four groups so rendering is the main difference.',
      'All pages sit behind the same Cloudflare zone, with WAF events logged for verified crawlers.',
      'Indexing is tracked daily with the Search Console URL Inspection API and server logs for 30 days.',
    ],
    method: [
      'Publish the four groups on the same day and submit one sitemap.',
      'Record the first crawl, first render and first index date for every URL.',
      'Fetch each URL as Googlebot and compare the initial HTML with the rendered DOM.',
      'Log every Cloudflare WAF or bot-management action against a verified crawler.',
      'Track impressions and the Google-selected canonical for 30 days, then publish the raw data.',
    ],
    testCases: [
      { id: 'TC-001', experiment: 'Server-side rendering', measurement: 'Initial HTML completeness' },
      { id: 'TC-002', experiment: 'Client-side rendering', measurement: 'Rendered content availability' },
      { id: 'TC-003', experiment: 'Static generation', measurement: 'Indexing latency' },
      { id: 'TC-004', experiment: 'Incremental static regeneration', measurement: 'Content refresh latency' },
      { id: 'TC-005', experiment: 'Cloudflare WAF', measurement: 'Verified crawler accessibility' },
      { id: 'TC-006', experiment: 'Sitemap discovery', measurement: 'URL discovery time' },
      { id: 'TC-007', experiment: 'Canonical validation', measurement: 'Google-selected canonical URL' },
      { id: 'TC-008', experiment: 'Mobile performance', measurement: 'LCP, INP, CLS' },
      { id: 'TC-009', experiment: 'AI search eligibility', measurement: 'Technical requirements met' },
      { id: 'TC-010', experiment: 'Search visibility', measurement: 'Impressions over 30 days' },
    ],
    results: [],
    image: {
      src: '/images/research/nextjs-google-indexing-benchmark.svg',
      png: '/images/research/nextjs-google-indexing-benchmark.png',
      alt: 'Experiment design: 80 Next.js pages in four groups (SSR, CSR, SSG, ISR) behind Cloudflare, crawled by Googlebot and AI crawlers, measured with Search Console and server logs.',
      width: 1200,
      height: 630,
    },
    services: [WEB, { href: '/book', label: 'Book a technical SEO consultation' }],
  },
  {
    code: 'ZH-RESEARCH-002',
    slug: 'on-device-ai-rust-android-benchmark',
    area: 'Mobile engineering · Artificial intelligence',
    status: 'Planned',
    published: '2026-12-04',
    updated: '2026-12-04',
    meta: {
      title: 'Running AI on Budget Android Phones: Rust vs JavaScript Benchmark',
      breadcrumb: 'On-device AI benchmark',
      seoTitle: 'On-Device AI on Android: Rust vs JavaScript Benchmark',
      ogTitle: 'Can a 4 GB Android Phone Run AI Offline? A Rust vs JavaScript Benchmark',
      twitterTitle: 'Rust vs React Native for On-Device AI on Budget Android Phones',
      excerpt: 'The same quantized model in JavaScript and in Rust, on 4 GB and 8 GB Android phones.',
      seoDescription:
        'An open benchmark of on-device AI on budget Android phones: the same quantized model in React Native and Rust, measuring speed, memory and battery.',
      ogDescription:
        'Cloud AI costs money on every request. This experiment measures whether affordable Android phones can run text and voice models locally, and what it costs in battery and heat.',
      twitterDescription:
        'Same model, two runtimes (JS and Rust), two phones (4 GB and 8 GB RAM), 10 test cases. Method is public; device results follow.',
      keywords: [
        'Rust vs React Native 2027',
        'on-device AI Android',
        'offline AI voice generator',
        'mobile LLM benchmark',
        'Rust Android performance',
        'local AI vs cloud AI',
        'quantized model mobile',
      ],
    },
    question:
      'Can affordable smartphones run AI models locally without cloud costs, heavy battery drain or a poor user experience?',
    abstract:
      'Most AI features in mobile apps send every request to a paid cloud API. For users on budget phones and patchy connections, that means cost, latency and no offline mode. This benchmark runs the same quantized models through a React Native JavaScript path and a Rust native path on 4 GB and 8 GB Android devices, starting with text and voice generation before trying anything as heavy as video.',
    hypothesis:
      'A Rust native path cuts latency and memory use enough to make small quantized text and voice models usable offline on a 4 GB phone, while the JavaScript path is only practical on 8 GB devices.',
    setup: [
      'One quantized text model and one voice model, identical weights and settings in both runtimes.',
      'Two Android test devices: a 4 GB RAM budget phone and an 8 GB RAM mid-range phone.',
      'A React Native app with two interchangeable inference back ends: JavaScript and Rust via a native module.',
      'Battery, temperature and memory sampled during every run; airplane mode for the offline tests.',
    ],
    method: [
      'Warm up each model, then run a fixed prompt set 50 times per runtime and device.',
      'Record time to first token, tokens per second, peak memory and crashes.',
      'Run 20 minutes of continuous inference to measure thermal throttling.',
      'Compare cost per generation against an equivalent cloud API call.',
      'Publish the app, the prompts and the raw measurements.',
    ],
    testCases: [
      { id: 'TC-011', experiment: 'JavaScript vs native integration', measurement: 'Execution latency' },
      { id: 'TC-012', experiment: 'Rust native inference', measurement: 'Memory consumption' },
      { id: 'TC-013', experiment: 'Quantized AI models', measurement: 'Quality vs model size' },
      { id: 'TC-014', experiment: '4 GB RAM Android', measurement: 'Stability and crashes' },
      { id: 'TC-015', experiment: '8 GB RAM Android', measurement: 'Generation throughput' },
      { id: 'TC-016', experiment: 'Offline generation', measurement: 'Completion rate' },
      { id: 'TC-017', experiment: 'Continuous inference', measurement: 'Thermal throttling' },
      { id: 'TC-018', experiment: 'Local vs cloud AI', measurement: 'Cost per generation' },
      { id: 'TC-019', experiment: 'Adaptive model selection', measurement: 'Resource efficiency' },
      { id: 'TC-020', experiment: 'Low-battery operation', measurement: 'Energy consumption' },
    ],
    results: [],
    image: {
      src: '/images/research/on-device-ai-rust-android-benchmark.svg',
      png: '/images/research/on-device-ai-rust-android-benchmark.png',
      alt: 'Experiment design: one quantized model run through a JavaScript path and a Rust native path on 4 GB and 8 GB Android phones, measuring latency, memory, heat, battery and crashes.',
      width: 1200,
      height: 630,
    },
    services: [WEB, { href: '/book', label: 'Book a mobile AI consultation' }],
  },
  {
    code: 'ZH-RESEARCH-003',
    slug: 'ai-agent-failure-prediction-benchmark',
    area: 'AI engineering · Machine learning',
    status: 'Planned',
    published: '2026-12-04',
    updated: '2026-12-04',
    meta: {
      title: 'Why AI Agents Fail: A 1,000-Task Reliability and Recovery Benchmark',
      breadcrumb: 'AI agent reliability benchmark',
      seoTitle: 'Why AI Agents Fail: 1,000-Task Reliability Benchmark',
      ogTitle: 'Why AI Agents Fail, and Whether You Can Predict It: 1,000 Tasks',
      twitterTitle: '1,000 AI Agent Tasks with Injected Failures: The Benchmark Plan',
      excerpt: '1,000 controlled agent tasks with injected failures, testing whether failures can be predicted and recovered.',
      seoDescription:
        'An open benchmark of AI agent reliability: 1,000 tasks with injected tool errors, timeouts and context limits, testing failure prediction, retries and cost.',
      ogDescription:
        'AI agents call the wrong tools, lose context and blow budgets. This benchmark injects those failures on purpose and measures which guardrails actually catch them.',
      twitterDescription:
        '1,000 tasks, single and multi-agent setups, reproducible injected failures, precision and recall for a failure predictor. Data and code will be public.',
      keywords: [
        'AI agent failure prediction',
        'AI agent benchmark 2027',
        'agentic AI reliability',
        'AI agent observability',
        'LLM evaluation metrics',
        'production AI agent monitoring',
        'AI agent guardrails',
      ],
    },
    question:
      'AI agents produce wrong outputs, call the wrong tools, exceed budgets and fail midway through multi-step work. How can developers catch those failures before they reach production users?',
    abstract:
      'Agent demos show the runs that worked. Production sees the rest. This benchmark runs 1,000 controlled tasks across single-agent and multi-agent setups, injects reproducible failures, and compares the same systems with and without a failure predictor and automatic recovery. The dataset, evaluation code and results will be published together.',
    hypothesis:
      'Signals available during a run (tool error patterns, token spend and step count) predict most failures early enough to recover, and a token budget with targeted retries lowers cost per successful task.',
    setup: [
      '1,000 scripted tasks with known correct outcomes: research, data extraction, multi-step tool use and code edits.',
      'Single-agent and multi-agent configurations using the same models and tools.',
      'A fault injector for invalid tool responses, API timeouts, context overflow and misleading inputs, each seeded so every run can be repeated.',
      'Full execution logs for every step: prompts, tool calls, tokens, latency and outcome.',
    ],
    method: [
      'Run every task with no guardrails to set the baseline failure rate.',
      'Train a failure predictor on half of the logged runs and test it on the other half.',
      'Re-run with retries, a token budget and production guardrails switched on.',
      'Compare success rate, recovery latency and cost per successful task.',
      'Publish the dataset, the evaluation code and every result, including failures.',
    ],
    testCases: [
      { id: 'TC-021', experiment: 'Single-agent execution', measurement: 'Task success rate' },
      { id: 'TC-022', experiment: 'Multi-agent execution', measurement: 'Coordination failures' },
      { id: 'TC-023', experiment: 'Invalid tool responses', measurement: 'Error recovery' },
      { id: 'TC-024', experiment: 'Hallucinated outputs', measurement: 'Factual error rate' },
      { id: 'TC-025', experiment: 'Context limitations', measurement: 'Information retention' },
      { id: 'TC-026', experiment: 'API timeout simulation', measurement: 'Recovery latency' },
      { id: 'TC-027', experiment: 'Agent failure prediction', measurement: 'Precision, recall, F1' },
      { id: 'TC-028', experiment: 'Automatic retries', measurement: 'Recovery success rate' },
      { id: 'TC-029', experiment: 'Token-budget enforcement', measurement: 'Cost per successful task' },
      { id: 'TC-030', experiment: 'Production guardrails', measurement: 'Critical failure rate' },
    ],
    results: [],
    image: {
      src: '/images/research/ai-agent-failure-prediction-benchmark.svg',
      png: '/images/research/ai-agent-failure-prediction-benchmark.png',
      alt: 'Experiment design: 1,000 tasks run by single and multi-agent setups, a fault injector adds tool errors and timeouts, a failure predictor triggers recovery, and success rate, precision, recall and cost are measured.',
      width: 1200,
      height: 630,
    },
    services: [WEB, { href: '/book', label: 'Book an AI automation consultation' }],
  },
];

export function getStudy(slug: string): ResearchStudy | undefined {
  return RESEARCH.find((study) => study.slug === slug);
}
