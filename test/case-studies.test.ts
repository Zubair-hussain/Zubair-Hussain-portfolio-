// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CASE_STUDIES, CASE_STUDIES_PATH, TRAINGUARD_PREDICTORS, TRAINGUARD_TEST } from '../src/lib/case-studies';
import { SITE_PAGES } from '../src/lib/site-pages';

const PUBLIC = join(__dirname, '..', 'public');

describe('case studies', () => {
  it.each(CASE_STUDIES)('$slug is listed for the sitemap and has all its images', (study) => {
    expect(SITE_PAGES.map((p) => p.path)).toContain(`${CASE_STUDIES_PATH}/${study.slug}`);
    const figures = study.sections.flatMap((s) => s.blocks).flatMap((b) => (b.type === 'figure' ? [b.image] : []));
    for (const image of [study.cover, ...figures]) {
      const file = join(PUBLIC, image.src);
      expect(existsSync(file), image.src).toBe(true);
      expect(readFileSync(file, 'utf8')).toContain(`viewBox="0 0 ${image.width} ${image.height}"`);
      expect(image.alt.length).toBeGreaterThan(40);
    }
    expect(existsSync(join(PUBLIC, study.cover.png))).toBe(true);
  });
});

describe('TrainGuard scores follow from the published counts', () => {
  it.each(TRAINGUARD_PREDICTORS)('$name', ({ caught, missed, falseAlarms, accuracy, f1 }) => {
    expect(caught + missed).toBe(TRAINGUARD_TEST.failures);
    const right = 1 - (missed + falseAlarms) / TRAINGUARD_TEST.cases;
    expect(`${(right * 100).toFixed(1)}%`).toBe(accuracy);
    expect(((2 * caught) / (2 * caught + missed + falseAlarms)).toFixed(3)).toBe(Number(f1).toFixed(3));
  });

  it('charts show the same scores and say the data is simulated', () => {
    const chart = readFileSync(join(PUBLIC, 'images/case-studies/ai-accuracy-vs-failures-caught.svg'), 'utf8');
    for (const p of TRAINGUARD_PREDICTORS) expect(chart).toContain(`>${p.accuracy}<`);
    expect(chart).toContain('Simulated data');
  });
});
