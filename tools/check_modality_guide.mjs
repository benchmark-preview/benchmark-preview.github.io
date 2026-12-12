// npm install playwright; CHROMIUM_PATH=/usr/bin/chromium node tools/check_modality_guide.mjs http://127.0.0.1:8740
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { modalityGroups } from '../assets/modalities-v5.mjs';

const site = process.argv[2] ?? 'http://127.0.0.1:8740';
const terms = modalityGroups.flatMap(([, , rows]) => rows);
assert.deepEqual(modalityGroups.map(([, , rows]) => rows.length), [2, 7, 11, 2, 8, 1, 2, 5]);
assert.equal(new Set(terms.map(([label]) => label)).size, 38);
assert(terms.every(row => row.length === 4 && row.every(value => typeof value === 'string' && value.trim())));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 950 } });
    try {
      await context.addInitScript(() => { if (!localStorage.getItem('mb100-language')) localStorage.setItem('mb100-language', 'zh'); });
      const page = await context.newPage();
      const errors = [];
      const requests = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => requests.push(new URL(r.url()).pathname));
      await page.goto(site + '/datasets/');
      assert(!requests.includes('/assets/modalities-v5.mjs'), 'guide definitions must not load on the dataset listing');
      if (width < 851) {
        const link = page.getByRole('link', { name: '模态介绍', exact: true });
        if (!(await link.isVisible())) await page.locator('button[aria-expanded]').first().click();
      }
      await page.getByRole('link', { name: '模态介绍', exact: true }).click();
      await page.getByRole('heading', { name: '模态介绍', level: 1 }).waitFor();
      assert.equal(new URL(page.url()).pathname, '/modalities');
      assert.equal(await page.locator('nav a[href="/modalities"]').getAttribute('aria-current'), 'page');
      assert.deepEqual(await page.locator('[data-modality]').evaluateAll(nodes => nodes.map(n => n.dataset.modality)), terms.map(([label]) => label));
      assert.equal(await page.locator('.modality-guide h2').count(), 8);
      const search = page.getByRole('searchbox', { name: '搜索模态' });
      await search.fill('染色质');
      await page.locator('[data-modality="chromatin accessibility measurement"]').waitFor();
      assert.equal(await page.locator('[data-modality]').count(), 1);
      await search.fill('does not exist');
      await page.getByText('没有匹配的模态，试试其他关键词。').waitFor();
      await search.fill('');
      assert.equal(await page.locator('[data-modality]').count(), 38);
      await page.getByRole('button', { name: 'Switch to English' }).click();
      await page.getByRole('heading', { name: 'Modality Guide', level: 1 }).waitFor();
      assert.equal(await page.title(), 'Modality Guide · MultiBench100');
      const size = await page.locator('html').evaluate(el => ({ width: el.scrollWidth, view: innerWidth }));
      assert(size.width <= size.view + 1, 'page overflows viewport');
      if (process.env.GUIDE_SCREENSHOT) await page.screenshot({ path: process.env.GUIDE_SCREENSHOT + '-' + width + '.png' });
      const res = await page.goto(site + '/modalities/');
      assert.equal(res.status(), 200);
      await page.getByRole('heading', { name: 'Modality Guide', level: 1 }).waitFor();
      assert.equal(await page.locator('[data-modality]').count(), 38);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
  console.log('Modality guide: 38 labels, 8 groups, lazy load, navigation, search, bilingual rendering, direct route, desktop and mobile passed.');
} finally { await browser.close(); }
