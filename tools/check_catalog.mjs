// npm install playwright; node tools/check_catalog.mjs http://127.0.0.1:8740
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://127.0.0.1:8740";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});
const listResponse = await fetch(base + "/catalog-data/v1/index.json");
assert(listResponse.ok, "catalogue index exists");
const datasets = await listResponse.json();

async function run(fn, params = {}) {
  const context = await browser.newContext(params);
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.toString()));
    await fn(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const url = slug => base + "/datasets/" + slug + "/";
const sections = ["overview", "preview", "structure", "resources"];

try {
  await run(async page => {
    const requests = [];
    page.on("request", r => requests.push(new URL(r.url()).pathname));
    await page.goto(base + "/datasets/?q=bigclonebench", { waitUntil: "domcontentloaded" });
    const item = page.getByRole("link", { name: /BigCloneBench/ }).first();
    await item.waitFor();
    assert(!requests.some(path => /\/catalog-data\/v1\/(details|samples)\//.test(path)), "list does not preload all details");
    await item.click();
    await page.locator("[data-section=preview] .catalog-external button").waitFor();
    assert.equal(await page.locator("iframe").count(), 0, "third-party embed waits for click");
    await page.route("https://huggingface.co/**/embed/viewer", route => route.fulfill({
      status: 200, contentType: "text/html", body: "<p>Upstream viewer</p>",
    }));
    await page.locator("[data-section=preview] .catalog-external button").click();
    await page.frameLocator("iframe").getByText("Upstream viewer").waitFor();
    await page.locator("main nav a").click();
    await item.waitFor();
    assert(new URL(page.url()).searchParams.get("q") === "bigclonebench");
  });

  await run(async page => {
    await page.goto(url("astrom3"), { waitUntil: "domcontentloaded" });
    await page.locator(".catalog-curve").waitFor();
    const view = page.locator("[data-section=preview]");
    assert.match(await view.innerText(), /ASASSN-V J184120|ASASSN-V\s+J184120/);
    assert.equal(await view.locator(".target-box pre").count(), 0);
    await view.locator(".segmented button").last().click();
    await view.getByText(/J233021/).waitFor();
  }, { viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 2 });

  await run(async page => {
    // Simulate an interrupted JSON request and verify retry without losing the link.
    const target = "**/details/northwestern_ucla.json";
    await page.route(target, route => route.fulfill({ status: 503 }));
    await page.goto(url("northwestern_ucla"), { waitUntil: "domcontentloaded" });
    const retry = page.locator("[data-dataset-template] [role=alert] button");
    await retry.waitFor();
    await page.unroute(target);
    await retry.click();
    await page.locator("details.catalog-evaluation summary").click();
    assert.match(await page.locator("details.catalog-evaluation").innerText(), /未核实默认划分的完整数量|Counts not verified for the full default split/);
  });

  const directory = [];
  for (const viewport of [{width: 1366, height: 900}, {width: 390, height: 844}]) {
    await run(async page => {
      const skeletons = [];
      for (const slug of ["fourmula_tiny", "algolabel"]) {
        await page.goto(url(slug), { waitUntil: "domcontentloaded" });
        await page.locator("[data-section=resources]").waitFor();
        if (slug === "algolabel") await page.locator(".target-box pre").waitFor();
        await page.locator(".catalog-evaluation summary").click();
        const shape = await page.locator("[data-dataset-template]").evaluate(el => ({
          version: el.dataset.datasetTemplate,
          sections: [...el.querySelectorAll("[data-section]")].map(section => ({
            kind: section.dataset.section,
            heading: section.querySelector("h2").textContent,
            rowLabels: [...section.querySelectorAll("th")].map(th => th.textContent),
          })),
          previewTiles: el.querySelectorAll(".catalog-preview-grid article").length,
          sampleControls: el.querySelectorAll(".catalog-sample-controls button").length,
          labelHeading: el.querySelector(".target-box h3").textContent,
          citationHeading: el.querySelector(".catalog-citation h3").textContent,
        }));
        assert.equal(shape.version, "v2");
        assert.equal(shape.previewTiles, 2);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug + " has no horizontal page overflow");
        skeletons.push(shape);
        if (process.env.CATALOG_SCREENSHOTS) await page.screenshot({
          path: process.env.CATALOG_SCREENSHOTS + "/" + slug + "-" + viewport.width + ".png",
          fullPage: true,
        });
      }
      assert.deepEqual(skeletons[0], skeletons[1]);
      directory.push(skeletons[0]);
    }, { viewport });
  }
  assert.deepEqual(directory[0], directory[1]);

  let next = 0;
  const parallel = Array.from({ length: 5 }, async () => {
    await run(async page => {
      while (next < datasets.length) {
        const { id, name } = datasets[next++];
        const response = await page.goto(url(id), { waitUntil: "domcontentloaded" });
        assert.equal(response.status(), 200, id);
        await page.locator("[data-section=resources]").waitFor({ timeout: 10000 });
        assert.equal(await page.locator("h1").innerText(), name, id);
        assert.deepEqual(await page.locator("[data-section]").evaluateAll(nodes =>
          nodes.map(n => n.dataset.section)), sections, id);
        assert.deepEqual(await page.locator("[data-section]").evaluateAll(nodes => nodes.map(n => ({
          kind: n.dataset.section, heading: n.querySelector("h2").textContent,
          rowLabels: [...n.querySelectorAll("th")].map(th => th.textContent),
        }))), directory[0].sections, id);
      }
    });
  });
  await Promise.all(parallel);
  console.log(`Verified ${datasets.length} detail routes, list/return, deferred iframe, mobile charts and retry`);
} finally {
  await browser.close();
}
