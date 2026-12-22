/**
 * Every public page, in one place. The sitemap, /llms.txt, /ai.json and the
 * chatbot all read this list, so a new page only needs one entry here.
 * test/site-pages.test.ts fails the build if a page exists but is missing.
 */
export interface SitePage {
  path: string;
  title: string;
  description: string;
  section: 'Main' | 'Services' | 'Writing' | 'Case studies' | 'Research' | 'Contact' | 'Legal';
  /** ISO date of the last meaningful content change. */
  updated: string;
  priority?: number;
}

export const SITE_PAGES: SitePage[] = [
  {
    path: '/',
    title: 'Portfolio home',
    description: 'Projects, skills, services, reviews and how to hire Zubair.',
    section: 'Main',
    updated: '2026-11-11',
    priority: 1,
  },
  {
    path: '/web-development-services',
    title: 'Web development services',
    description: 'Next.js websites, web apps, React Native mobile apps and AI chatbots, built for speed and SEO.',
    section: 'Services',
    updated: '2026-11-11',
    priority: 0.9,
  },
  {
    path: '/video-editing-services',
    title: 'Video editing services',
    description: 'YouTube, Reels, TikTok, ads and podcast clips with sound design and colour grading.',
    section: 'Services',
    updated: '2026-11-11',
    priority: 0.8,
  },
  {
    path: '/graphic-design-services',
    title: 'Graphic design and UI/UX services',
    description: 'Logos, brand identity, social creatives, thumbnails and UI/UX design. Plans start from $5.',
    section: 'Services',
    updated: '2026-11-11',
    priority: 0.8,
  },
  {
    path: '/blogs',
    title: 'Articles',
    description: 'Guides and news on Next.js, React Native, AI and developer tools.',
    section: 'Writing',
    updated: '2026-11-07',
    priority: 0.8,
  },
  {
    path: '/case-studies',
    title: 'AI case studies',
    description: 'Finished AI work with the counts behind the score: what the model caught, missed and got wrong.',
    section: 'Case studies',
    updated: '2026-12-23',
    priority: 0.8,
  },
  {
    path: '/case-studies/ai-accuracy-vs-f1-score',
    title: 'Accuracy vs F1 score: how 96.4% accuracy caught nothing',
    description: 'A case study on simulated data: why accuracy hides missed failures and false alarms, and 5 questions to ask an AI vendor.',
    section: 'Case studies',
    updated: '2026-12-23',
    priority: 0.8,
  },
  {
    path: '/research',
    title: 'Engineering research and benchmarks',
    description: 'Reproducible experiments on Next.js indexing, on-device AI on Android and AI agent reliability.',
    section: 'Research',
    updated: '2026-12-04',
    priority: 0.8,
  },
  {
    path: '/research/nextjs-google-indexing-benchmark',
    title: 'Next.js SSR vs CSR vs SSG: Google indexing experiment',
    description: 'An 80-page experiment on how Google crawls, renders and indexes each Next.js rendering strategy behind Cloudflare.',
    section: 'Research',
    updated: '2026-12-04',
    priority: 0.7,
  },
  {
    path: '/research/on-device-ai-rust-android-benchmark',
    title: 'On-device AI on budget Android: Rust vs JavaScript',
    description: 'The same quantized model in React Native JavaScript and Rust on 4 GB and 8 GB Android phones.',
    section: 'Research',
    updated: '2026-12-04',
    priority: 0.7,
  },
  {
    path: '/research/ai-agent-failure-prediction-benchmark',
    title: 'Why AI agents fail: 1,000-task reliability benchmark',
    description: '1,000 agent tasks with injected failures, testing failure prediction, retries and cost per successful task.',
    section: 'Research',
    updated: '2026-12-04',
    priority: 0.7,
  },
  {
    path: '/book',
    title: 'Book a call',
    description: 'Pick a date and time for a free 30-minute Google Meet call.',
    section: 'Contact',
    updated: '2026-11-07',
    priority: 0.6,
  },
  {
    path: '/privacy-policy',
    title: 'Privacy and cookie policy',
    description: 'How personal data and cookies are handled, including GDPR and CCPA rights.',
    section: 'Legal',
    updated: '2026-10-31',
    priority: 0.3,
  },
];

/** Routes that exist on purpose but should not be listed. */
export const UNLISTED_PATHS = ['/03-jacob-coxon-full-article.html'];
