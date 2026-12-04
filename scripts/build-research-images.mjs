// Draws the experiment-design diagram for each research study.
//   node scripts/build-research-images.mjs
// Output: public/images/research/<slug>.svg and .png (1200x630, also the social image).
// Diagrams show the method only. They never show results that were not measured.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = 'public/images/research';
const C = {
  bg: '#FAF9F5', card: '#F0EEE6', line: '#D6D2C4', ink: '#141413', muted: '#5E5D59',
  clay: '#D97757', clayDark: '#B85C3E', olive: '#788C5D', kraft: '#D4A27F',
};
const MONO = 'JetBrains Mono, Consolas, Courier New, monospace';
const SERIF = 'Georgia, Times New Roman, serif';
const SANS = 'Inter, Segoe UI, Helvetica, Arial, sans-serif';

// Escapes text and attribute values (quotes included) for SVG output.
const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const text = (x, y, s, { size = 20, font = SANS, fill = C.ink, weight = 400, anchor = 'start', spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(s)}</text>`;

function diagram({ code, title, steps, metrics, alt }) {
  const n = steps.length;
  const gap = 24;
  const w = (1080 - gap * (n - 1)) / n;
  const boxes = steps.map(([head, ...lines], i) => {
    const x = 60 + i * (w + gap);
    const fill = i === n - 1 ? '#E3DACC' : C.card;
    const arrow = i < n - 1
      ? `<path d="M${x + w + 4} 335 H${x + w + gap - 4}" stroke="${C.clay}" stroke-width="4" stroke-linecap="round"/><path d="M${x + w + gap - 11} 327 L${x + w + gap - 3} 335 L${x + w + gap - 11} 343" fill="none" stroke="${C.clay}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
      : '';
    return `<rect x="${x}" y="230" width="${w}" height="210" rx="18" fill="${fill}" stroke="${C.line}" stroke-width="2"/>
${text(x + w / 2, 290, head, { size: 24, font: SERIF, anchor: 'middle' })}
${lines.map((l, j) => text(x + w / 2, 332 + j * 28, l, { size: 17, font: MONO, fill: C.muted, anchor: 'middle' })).join('\n')}
${arrow}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${esc(alt)}">
<rect width="1200" height="630" rx="20" fill="${C.bg}"/>
${text(60, 78, `${code} · EXPERIMENT DESIGN`, { size: 18, font: MONO, fill: C.clayDark, weight: 600, spacing: 2 })}
${text(60, 150, title, { size: 46, font: SERIF })}
<rect x="60" y="176" width="330" height="30" rx="15" fill="${C.kraft}"/>
${text(225, 197, 'PLANNED · RESULTS PENDING', { size: 15, font: MONO, fill: C.ink, weight: 700, anchor: 'middle' })}
${boxes.join('\n')}
${text(60, 500, 'Measures:', { size: 19, font: MONO, fill: C.olive, weight: 700 })}
${text(180, 500, metrics, { size: 19, font: MONO, fill: C.ink })}
${text(60, 580, 'zubairhussain.xyz/research · methods, data and code published openly', { size: 17, font: MONO, fill: C.muted })}
</svg>`;
}

const STUDIES = [
  {
    slug: 'nextjs-google-indexing-benchmark',
    code: 'ZH-RESEARCH-001',
    title: 'How Google indexes each Next.js strategy',
    steps: [
      ['80 test pages', '20 × SSR', '20 × CSR', '20 × SSG', '20 × ISR'],
      ['Cloudflare edge', 'WAF events', 'logged per', 'crawler'],
      ['Crawlers', 'Googlebot', 'Bingbot', 'AI crawlers'],
      ['Measurement', 'Search Console', 'URL Inspection', 'server logs'],
    ],
    metrics: 'index latency · rendered HTML · canonical · impressions',
    alt: 'Experiment design: 80 Next.js pages in four groups (SSR, CSR, SSG, ISR) behind Cloudflare, crawled by Googlebot and AI crawlers, measured with Search Console and server logs.',
  },
  {
    slug: 'on-device-ai-rust-android-benchmark',
    code: 'ZH-RESEARCH-002',
    title: 'AI on budget Android: Rust vs JavaScript',
    steps: [
      ['Same model', 'quantized', 'text + voice', 'same settings'],
      ['Two runtimes', 'React Native JS', 'Rust native', 'module'],
      ['Two phones', '4 GB RAM', '8 GB RAM', 'offline mode'],
      ['Sampled', 'every run', 'battery, heat', 'memory'],
    ],
    metrics: 'latency · memory · throttling · battery · crashes · cost',
    alt: 'Experiment design: one quantized model run through a JavaScript path and a Rust native path on 4 GB and 8 GB Android phones, measuring latency, memory, heat, battery and crashes.',
  },
  {
    slug: 'ai-agent-failure-prediction-benchmark',
    code: 'ZH-RESEARCH-003',
    title: 'Why AI agents fail, and catching it early',
    steps: [
      ['1,000 tasks', 'known correct', 'outcomes'],
      ['Agents', 'single agent', 'multi-agent'],
      ['Fault injector', 'tool errors', 'timeouts', 'context limits'],
      ['Predictor', 'retries', 'token budget', 'guardrails'],
    ],
    metrics: 'success rate · precision / recall / F1 · cost per task',
    alt: 'Experiment design: 1,000 tasks run by single and multi-agent setups, a fault injector adds tool errors and timeouts, a failure predictor triggers recovery, and success rate, precision, recall and cost are measured.',
  },
];

await mkdir(OUT, { recursive: true });
for (const study of STUDIES) {
  const svg = diagram(study);
  await writeFile(`${OUT}/${study.slug}.svg`, svg);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${OUT}/${study.slug}.png`);
  console.log(`wrote ${OUT}/${study.slug}.{svg,png}`);
}
