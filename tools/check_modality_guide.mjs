// npm install playwright; CHROMIUM_PATH=/usr/bin/chromium node tools/check_modality_guide.mjs http://127.0.0.1:8740
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { modalityGroups } from '../assets/modalities-v5.mjs';
import { modalitySlug, representations } from '../assets/modality-details.mjs';
import { articles } from '../assets/modality-articles.mjs';
import { figures } from '../assets/modality-figures.mjs';

const site = process.argv[2] ?? 'http://127.0.0.1:8740';
const rows = modalityGroups.flatMap(([, , terms]) => terms);
const keys = rows.map(([label]) => modalitySlug(label));
assert.equal(new Set(keys).size, 38);
assert.equal(modalityGroups.length, 8);
assert.deepEqual(Object.keys(representations).sort(), [...keys].sort());
assert.deepEqual(Object.keys(figures).sort(), [...keys].sort());
assert.deepEqual(Object.keys(articles).sort(), [...keys].sort());
for (const article of Object.values(articles)) {
  for (const section of ['overview','representation','applications']) {
    const [en, zh] = article[section];
    assert(en.length > 80 && zh.length > 30);
    assert(!/\p{Script=Han}/u.test(en));
    assert(/\p{Script=Han}/u.test(zh));
    assert(!/[\r\n]/.test(en + zh));
  }
  assert.equal(article.diagram.labels.length, 6);
}
for (const image of Object.values(figures)) {
  assert(image.url.startsWith('/assets/modality-figures/'));
  assert.match(image.source, /^https:\/\//);
  assert(image.license && image.licenseUrl && image.author);
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
async function readHeaderThemes(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const previous = root.getAttribute('data-theme');
    const result = {};
    const selectors = ['.nav', '.nav .brand', '.nav .nav-active', '.nav .language-switch', '.nav .nav-links'];
    const properties = ['backgroundColor', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'boxShadow'];
    for (const theme of ['light','dark']) {
      root.setAttribute('data-theme', theme);
      result[theme] = selectors.map(selector => {
        const found = document.querySelector(selector);
        if (!found) throw new Error('Missing shared header element ' + selector);
        const style = getComputedStyle(found);
        return properties.map(property => style[property]);
      });
    }
    if (previous === null) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', previous);
    return result;
  });
}
try {
  for (const width of [390, 1440]) {
    const p = await browser.newPage({ viewport: {width, height: 960} });
    p.setDefaultTimeout(8000);
    assert.equal((await p.request.get(site + '/modalities/image-credits/')).status(),404);
    const errors = [], requests = [];
    p.on('pageerror', err => errors.push(err.message));
    p.on('request', req => requests.push(new URL(req.url()).pathname));
    await p.addInitScript(() => { if (!localStorage.getItem('mb100-language')) localStorage.setItem('mb100-language', 'zh'); });
    await p.goto(site + '/datasets/');
    await p.locator('.nav').waitFor();
    const catalogueHeader = await readHeaderThemes(p);
    assert(!requests.some(x => /modality-handbook|modality-figures/.test(x)), 'handbook must not load on the catalogue');
    if (width < 700) await p.locator('header button[aria-expanded]').click();
    await p.getByRole('link', {name:'模态介绍',exact:true}).click();
    await p.getByRole('heading', {name:'模态手册',level:1}).waitFor();
    assert.equal(await p.locator('main [data-modality]').count(), 38);
    assert.equal(await p.locator('.md-kicker, a[href*="image-credits"]').count(),0);
    assert(!/REFERENCE · V5|参考手册 · V5/.test(await p.locator('main').innerText()));
    assert(!requests.some(x => x.startsWith('/assets/modality-figures/')), 'index must not load any images');
    await p.route('**/assets/modality-handbook.mjs', route => route.abort());
    await p.route('**/assets/modality-handbook.css', route => route.abort());
    await p.goto(site + '/modalities/');
    await p.getByRole('heading', {name:'模态手册',level:1}).waitFor();
    assert.equal(await p.locator('script[src="/assets/catalog-shell-v5.js?v=6"]').count(), 1);
    assert.equal(await p.locator('link[rel="stylesheet"][href="/assets/modality-handbook.css?v=4"]').count(), 1);
    assert.equal(await p.locator('.md-kicker').count(),0);
    await p.locator('link[rel="stylesheet"][href="/assets/modality-handbook.css?v=4"]').evaluate(async link => {
      if (!link.sheet) await new Promise((resolve, reject) => { link.addEventListener('load', resolve, {once:true}); link.addEventListener('error', reject, {once:true}); });
    });
    assert.deepEqual(await readHeaderThemes(p), catalogueHeader, 'guide must use the unmodified site header');
    await p.getByRole('searchbox').fill('染色质');
    assert.equal(await p.locator('main [data-modality]').count(),1);
    await p.locator('main [data-modality]').getByRole('link').click();
    await p.getByRole('heading',{name:'染色质可及性测量',level:1}).waitFor();
    assert.equal(new URL(p.url()).pathname,'/modalities/chromatin-accessibility-measurement/');
    assert.equal(await p.locator('#modality-sidebar a[aria-current=page]').count(), 1);
    if (width < 700) {
      await p.getByRole('button',{name:/浏览模态分类/}).click();
      await p.locator('#modality-sidebar').getByRole('link',{name:'RGB 图像',exact:true}).click();
      await p.getByRole('heading',{name:'RGB 图像',level:1}).waitFor();
      assert.equal(await p.getByRole('button',{name:/浏览模态分类/}).getAttribute('aria-expanded'),'false');
    }
    await p.getByRole('button',{name:'Switch to English'}).click();
    const expected = width < 700 ? 'RGB image' : 'chromatin accessibility measurement';
    await p.getByRole('heading',{name:expected,level:1}).waitFor();
    assert.equal(await p.title(), expected + ' · MultiBench100');
    const trigger = p.locator('#overview .md-figure-trigger');
    await trigger.focus();
    if (width < 700) await trigger.click();
    else await trigger.press('Enter');
    const dialog = p.getByRole('dialog', {name:'Image source and license'});
    await dialog.waitFor();
    assert(await dialog.getByRole('link').count() === 2);
    if (width < 700) await dialog.getByRole('button', {name:'Close'}).click();
    else await p.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    assert(await trigger.evaluate(e => e === document.activeElement));
    if (width >= 700) {
      await p.getByRole('navigation',{name:'On this page'}).getByRole('link',{name:'3. Applications'}).click();
      assert(new URL(p.url()).hash === '#applications');
    }
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
    if (process.env.GUIDE_SCREENSHOT) await p.screenshot({path:process.env.GUIDE_SCREENSHOT+'-'+width+'.png'});
    if (width === 1440) {
      for (const [label] of rows) {
        const slug = modalitySlug(label);
        const res = await p.goto(site + '/modalities/' + slug + '/', {waitUntil:'domcontentloaded'});
        assert.equal(res.status(), 200, slug);
        await p.getByRole('heading',{name:label,level:1,exact:true}).waitFor();
        async function checkSections(zh) {
          const sections = p.locator('main .md-article-section');
          assert.deepEqual(await sections.locator(':scope > h2').allTextContents(), zh
            ? ['1. 概述','2. 数据表示','3. 应用']
            : ['1. Overview','2. Representation','3. Applications'], slug);
          assert.equal(await sections.count(), 3, slug);
          for (const section of await sections.all()) {
            assert.deepEqual(await section.evaluate(node => [...node.children].map(c => c.tagName)),
              ['H2','P','FIGURE'], slug);
          }
          assert.equal(await sections.locator('figure').count(),3,slug);
          assert.equal(await sections.locator('figure svg[role=img]').count(),2,slug);
          assert.equal(await sections.locator('figure img').count(),1,slug);
          assert(!await sections.locator('figure svg[role=img]').evaluateAll((ss,isZh)=>ss.some(svg=>/\p{Script=Han}/u.test(svg.textContent)!==isZh), zh), slug);
        }
        await checkSections(false);
        assert.equal(await p.locator('.md-figure figcaption, .md-credit').count(), 0, slug);
        assert.equal(await p.locator('.md-figure img').getAttribute('alt'), figures[slug].en);
        assert.equal(await p.locator('a[href*="image-credits"], dialog[open]').count(),0,slug);
        const credit = p.locator('.md-image-license');
        assert.equal(await credit.locator('a').first().getAttribute('href'),figures[slug].source);
        assert.equal(await credit.locator('a').nth(1).getAttribute('href'),figures[slug].licenseUrl);
        assert((await credit.textContent()).includes(figures[slug].author), slug);
        await p.waitForFunction(() => document.querySelector('.md-figure img')?.naturalWidth > 0);
        assert.equal(await p.locator('.md-toc a').count(),3);
        await p.getByRole('button',{name:'切换为中文'}).click();
        await checkSections(true);
        await p.getByRole('button',{name:'Switch to English'}).click();
        await checkSections(false);
      }
      for (const dataset of ['algolabel','fourmula_tiny','bigclonebench','bidmc']) {
        await p.goto(site+'/datasets/'+dataset+'/');
        const main = p.locator('[data-dataset-template]');
        await main.locator('[data-section=resources]').waitFor();
        assert.deepEqual(await main.evaluate(el => [...el.children].map(n => n.dataset.section??n.tagName)),
          ['HEADER','overview','preview','structure','resources']);
      }
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
  console.log('All 38 deep links and images, localized navigation, mobile sidebar, search, and four dataset detail pages passed.');
} finally { await browser.close(); }
