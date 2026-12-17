// Usage: node tools/check_previews.mjs http://127.0.0.1:8759
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.argv[2] ?? "http://127.0.0.1:8759";
const get = async path => {
  const r = await fetch(base + path);
  assert(r.ok, path);
  return r.json();
};
const dataRoot = "/catalog-data/v1/";
const index = await get(dataRoot + "index.json");
const cases = [];
const prefetchLimit = 6;
for (let start = 0; start < index.length; start += prefetchLimit) {
  const batch = await Promise.all(index.slice(start, start + prefetchLimit).map(async ({id}) => {
    const detail = await get(dataRoot + "details/" + id + ".json");
    const samples = ["local", "unpaired"].includes(detail.preview.kind) ? await get(dataRoot + "samples/" + id + ".json") : [];
    return {id, kind: detail.preview.kind, samples, remote: !!samples?.source};
  }));
  cases.push(...batch);
}
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined,args:["--no-sandbox"]});
const failed = [];
const advisory = [];
let records = 0, tiles = 0, next = 0;
try {
  await Promise.all(Array.from({length: 6}, async () => {
    const page = await browser.newPage({viewport: {width: 1000, height: 850}});
    let failedAssets = [];
    page.on("response", r => {
      if (!r.ok() && new URL(r.url()).pathname.startsWith("/preview-assets/")) failedAssets.push([r.status(),r.url()]);
    });
    try {
      while (next < cases.length) {
        const {id, kind, samples, remote} = cases[next++];
        if (remote) continue; // Provider contract is covered by check_catalog and live QA.
        failedAssets = [];
        try {
          const r = await page.goto(base + "/datasets/" + id + "/", {waitUntil:"domcontentloaded"});
          assert(r.ok());
          const view = page.locator("[data-section=preview]");
          await view.waitFor({timeout: 12000});
          if (kind === "unavailable") {
            const structure = view.locator('a[href="#structure"]');
            await structure.waitFor({timeout: 5000});
            assert.equal(await view.locator("article, iframe, button").count(), 0);
            assert.equal(await view.locator("a").count(), 1);
            assert((await view.locator(".detail-note").innerText()).trim().length > (await structure.innerText()).length);
            continue;
          }
          for (let i = 0; i < samples.length; i++) {
            if (i > 0) await view.locator(".segmented button").last().click();
            if (samples.length > 1) await view.getByText(`${i+1} / ${samples.length}`,{exact:true}).waitFor();
            if (i === 0) await view.locator("article[data-preview-item]").first().waitFor();
            const list = view.locator("article[data-preview-item]");
            const sample = samples[i];
            assert.deepEqual(await list.evaluateAll(els => els.map(n => n.dataset.previewItem)), sample.modalities.map(m => m.name));
            for (let m=0; m<sample.modalities.length; m++) {
              const raw = sample.modalities[m];
              const tile = list.nth(m);
              await tile.scrollIntoViewIfNeeded();
              if (raw.renderer === "series" || (raw.renderer && raw.url)) {
                const chart = tile.locator("svg.catalog-curve");
                await chart.waitFor({state: "visible", timeout: 6000});
                const plot = await chart.evaluate(svg => ({
                  lines: [...svg.querySelectorAll("polyline")].map(line => (line.getAttribute("points") ?? "").trim()),
                  dots: [...svg.querySelectorAll("circle")].map(dot => [dot.getAttribute("cx"), dot.getAttribute("cy")]),
                  labels: svg.textContent,
                }));
                const finite = pair => pair.length === 2 && pair.every(value =>
                  typeof value === "string" && value.trim() && Number.isFinite(Number(value)));
                assert(plot.lines.length || plot.dots.length >= 2, "chart has no plotted data");
                if (raw.renderer === "series") assert(plot.lines.length, "time series has no plotted line");
                for (const line of plot.lines) {
                  const points = line.split(/\s+/).map(point => point.split(","));
                  assert(points.length >= 2 && points.every(finite), "invalid line coordinates");
                }
                assert(plot.dots.every(finite), "invalid point coordinates");
                assert(!/\b(?:NaN|Infinity)\b/.test(plot.labels), "nonfinite chart labels");
              } else if (raw.status === "inline") {
                const isRemoteImage = typeof raw.content === "string" && /^https?:\/\/\S+$/i.test(raw.content.trim()) &&
                  /(?:return|format|fmt)=png|\.(?:png|jpe?g|gif|webp)(?:\?|$)/i.test(raw.content);
                if (isRemoteImage) {
                  await tile.locator("img, a").first().waitFor({timeout: 6000});
                  advisory.push([id, i, raw.name, "externally hosted inline image"]);
                } else {
                  await tile.locator("pre").waitFor({timeout: 7000});
                  assert((await tile.locator("pre").innerText()).trim().length > 0, "empty inline text");
                }
              } else if (raw.url) {
                if (/^\.(png|jpe?g|webp|gif|avi|flv)$/.test(raw.extension)) {
                  await tile.locator("img").waitFor({timeout: 8000});
                  await tile.locator("img").evaluate(img => img.decode());
                  assert(await tile.locator("img").evaluate(img => img.naturalWidth>0));
                } else if (/^\.(mp4|webm|wav|mp3)$/.test(raw.extension)) {
                  const player = tile.locator("video,audio");
                  await player.waitFor({timeout: 6000});
                  const playback = await player.evaluate(el => new Promise(resolve => {
                    if (el.readyState > 0 || el.error) return resolve({ready:el.readyState,error:el.error?.code});
                    const finish=()=>resolve({ready:el.readyState,error:el.error?.code});
                    el.addEventListener("loadedmetadata",finish,{once:true});
                    el.addEventListener("error",finish,{once:true});
                    setTimeout(finish,3500);
                  }));
                  if (!playback.ready) advisory.push([id,i,raw.name, "media codec / metadata", playback.error ?? null]);
                } else {
                  await tile.locator("pre").waitFor({timeout: 8000});
                  assert((await tile.locator("pre").innerText()).trim().length > 0, "empty static payload");
                }
              } else {
                await tile.locator(".reference-state").waitFor({timeout: 6000});
                assert((await tile.locator(".reference-state").innerText()).trim().length > 0, "missing reference-only state");
              }
              tiles++;
            }
            records++;
          }
          assert.deepEqual(failedAssets, []);
        } catch (error) { failed.push({id, error:String(error), failedAssets}); }
      }
    } finally {await page.close();}
  }));
  console.log(JSON.stringify({routes:cases.length,records,tiles,failed,advisory},null,2));
  assert.equal(failed.length,0, "sample previews failed");
} finally {await browser.close();}
