// Draws the cover and charts for each case study.
//   node scripts/build-case-study-images.mjs   (Node 22.18+, it imports a .ts file)
// Output: public/images/case-studies/*.svg, plus a 1200x630 .png cover for social cards.
// Every number is read from src/lib/case-studies.ts, never typed here.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import {
  CASE_STUDIES,
  TRAINGUARD_LOSS as LOSS,
  TRAINGUARD_PREDICTORS as PREDICTORS,
  TRAINGUARD_TEST as TEST,
} from '../src/lib/case-studies.ts';

const OUT = 'public/images/case-studies';
const C = {
  bg: '#FAF9F5', card: '#F0EEE6', line: '#D6D2C4', ink: '#141413', muted: '#5E5D59',
  clay: '#B85C3E', blue: '#2A78D6', gray: '#8A877D',
};
const MONO = 'JetBrains Mono, Consolas, Courier New, monospace';
const SERIF = 'Georgia, Times New Roman, serif';
const SANS = 'Inter, Segoe UI, Helvetica, Arial, sans-serif';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const num = (n) => n.toLocaleString('en-US');
const text = (x, y, s, { size = 20, font = SANS, fill = C.ink, weight = 400, anchor = 'start', spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(s)}</text>`;

/** 24px bar: square at the baseline, 4px rounded data end. Zero draws nothing. */
const bar = (x, y, w, fill) => {
  if (w <= 0) return '';
  const r = Math.min(4, w);
  return `<path d="M${x} ${y} H${(x + w - r).toFixed(1)} q${r} 0 ${r} ${r} V${y + 24 - r} q0 ${r} -${r} ${r} H${x} Z" fill="${fill}"/>`;
};

const svg = (w, h, alt, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
<rect width="${w}" height="${h}" fill="${C.bg}"/>
${body.filter(Boolean).join('\n')}
</svg>
`;

const X0 = 230; // shared baseline for every bar
const MAXW = 370;
const SOURCE = `Simulated data · TrainGuard-10M · ${num(TEST.cases)} test cases`;
const source = (h) => text(36, h - 26, SOURCE, { size: 17, fill: C.muted });
const title = (s) => text(36, 56, s, { size: 29, font: SERIF });

/** A labelled group of horizontal bars on one zero-based scale. */
function panel(y, heading, rows, max) {
  const top = y + 24;
  return [
    text(36, y, heading, { size: 20, weight: 700 }),
    `<path d="M${X0} ${top - 4} V${top + rows.length * 42 - 10}" stroke="${C.line}" stroke-width="1"/>`,
    ...rows.flatMap((row, i) => {
      const by = top + i * 42;
      const w = (row.value / max) * MAXW;
      return [
        text(X0 - 14, by + 19, row.label, { size: 20, font: row.mono ? MONO : SANS, anchor: 'end' }),
        bar(X0, by, w, row.color),
        text(X0 + w + 10, by + 19, row.text, { size: 20, weight: 700 }),
      ];
    }),
  ];
}

const isCode = (p) => p.name === 'return False';
const [doNothing, rule, model] = PREDICTORS;

function cover({ alt }) {
  return svg(1200, 630, alt, [
    text(70, 92, 'CASE STUDY · AI MODEL EVALUATION', { size: 22, font: MONO, fill: C.clay, weight: 600, spacing: 2 }),
    `<rect x="70" y="130" width="1060" height="130" rx="16" fill="${C.ink}"/>`,
    text(110, 214, doNothing.name, { size: 58, font: MONO, fill: C.bg }),
    text(66, 420, doNothing.accuracy, { size: 124, weight: 700 }),
    text(74, 474, 'accuracy', { size: 34, fill: C.muted }),
    `<path d="M600 312 V478" stroke="${C.line}" stroke-width="2"/>`,
    text(658, 420, num(doNothing.caught), { size: 124, weight: 700, fill: C.clay }),
    text(664, 474, `of ${num(TEST.failures)} failures caught`, { size: 34, fill: C.muted }),
    text(70, 572, `Simulated data, ${num(TEST.cases)} test cases · zubairhussain.xyz`, { size: 24, fill: C.muted }),
  ]);
}

function imbalance({ alt }) {
  const share = TEST.failures / TEST.cases;
  const dark = Math.round(share * 1000);
  // Fixed-seed picks, so the drawing is identical on every run.
  const picks = new Set();
  for (let s = 7; picks.size < dark; ) {
    s = (s * 1103515245 + 12345) % 2147483648;
    picks.add(Math.floor((s / 2147483648) * 1000));
  }
  const squares = (on) =>
    Array.from({ length: 1000 }, (_, i) => i)
      .filter((i) => picks.has(i) === on)
      .map((i) => `M${36 + (i % 50) * 13} ${128 + Math.floor(i / 50) * 13}h11v11h-11z`)
      .join('');
  return svg(720, 500, alt, [
    title('Failures are rare, so “no failure” is usually right'),
    text(36, 96, `Each square is ${TEST.cases / 1000} of the ${num(TEST.cases)} test cases`, { size: 20, fill: C.muted }),
    `<path d="${squares(false)}" fill="${C.line}"/>`,
    `<path d="${squares(true)}" fill="${C.clay}"/>`,
    `<rect x="36" y="414" width="16" height="16" fill="${C.clay}"/>`,
    text(62, 429, `Fails in the next 10 steps: ${(share * 100).toFixed(1)}%`, { size: 20 }),
    `<rect x="430" y="414" width="16" height="16" fill="${C.line}"/>`,
    text(456, 429, 'Does not fail', { size: 20 }),
    source(500),
  ]);
}

function accuracyVsCaught({ alt }) {
  const label = (p) => ({ label: p.name, mono: isCode(p) });
  return svg(720, 530, alt, [
    title('Accuracy hides which predictor finds failures'),
    ...panel(116, 'Accuracy', PREDICTORS.map((p) => ({
      ...label(p), value: Number.parseFloat(p.accuracy), text: p.accuracy, color: C.gray,
    })), 100),
    ...panel(320, `Failures caught, out of ${num(TEST.failures)}`, PREDICTORS.map((p) => ({
      ...label(p), value: p.caught, text: num(p.caught), color: C.blue,
    })), TEST.failures),
    source(530),
  ]);
}

function falseAlarms({ alt }) {
  const rows = (p) => [
    { label: 'Caught', value: p.caught, text: num(p.caught), color: C.blue },
    { label: 'Missed', value: p.missed, text: num(p.missed), color: C.gray },
    { label: 'False alarms', value: p.falseAlarms, text: num(p.falseAlarms), color: C.clay },
  ];
  const max = Math.max(rule.falseAlarms, model.falseAlarms);
  return svg(720, 500, alt, [
    title('Similar catches, very different false alarms'),
    ...panel(112, `${rule.name} (${rule.rule.toLowerCase()})`, rows(rule), max),
    ...panel(296, `${model.name} (${model.rule.toLowerCase()})`, rows(model), max),
    source(500),
  ]);
}

function f1({ alt }) {
  return svg(720, 500, alt, [
    title('F1 score: one clear win, one narrow loss'),
    ...panel(112, 'Will the run fail in the next 10 steps?', PREDICTORS.map((p) => ({
      label: p.name, mono: isCode(p), value: Number(p.f1), text: p.f1, color: p === model ? C.blue : C.gray,
    })), 1),
    ...panel(304, 'Is the run marked as reproducible?', [
      { label: 'Always “yes”', value: Number(LOSS.alwaysYes), text: LOSS.alwaysYes, color: C.gray },
      { label: model.name, value: Number(LOSS.model), text: LOSS.model, color: C.blue },
    ], 1),
    text(36, 440, 'F1 runs from 0 to 1. Higher is better.', { size: 18, fill: C.muted }),
    source(500),
  ]);
}

const DRAW = {
  'ai-accuracy-vs-f1-score.svg': cover,
  'ai-accuracy-imbalanced-data.svg': imbalance,
  'ai-accuracy-vs-failures-caught.svg': accuracyVsCaught,
  'ai-false-alarms-comparison.svg': falseAlarms,
  'ai-model-vs-baseline-f1.svg': f1,
};

await mkdir(OUT, { recursive: true });
for (const study of CASE_STUDIES) {
  const figures = study.sections.flatMap((s) => s.blocks).filter((b) => b.type === 'figure').map((b) => b.image);
  for (const image of [study.cover, ...figures]) {
    const file = image.src.split('/').pop();
    const markup = DRAW[file](image);
    await writeFile(`${OUT}/${file}`, markup);
    console.log(`wrote ${OUT}/${file}`);
    if (image.png) {
      const png = image.png.split('/').pop();
      await sharp(Buffer.from(markup)).png({ compressionLevel: 9 }).toFile(`${OUT}/${png}`);
      console.log(`wrote ${OUT}/${png}`);
    }
  }
}
