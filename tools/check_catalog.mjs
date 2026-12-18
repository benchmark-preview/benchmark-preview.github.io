// npm install playwright; node tools/check_catalog.mjs http://127.0.0.1:8740
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { catalogGroups, datasetKinds, datasetTasks, taskCount } from "../assets/catalog-view.mjs";

const base = process.argv[2] ?? "http://127.0.0.1:8740";
const response = await fetch(base + "/catalog-data/v1/index.json");
assert(response.ok);
const datasets = await response.json();
const byId = new Map(datasets.map(dataset => [dataset.id, dataset]));
const groups = catalogGroups(datasets);
assert.equal(groups.length, 126);
assert.equal(taskCount(datasets), 177);
assert.equal(new Set(datasets.flatMap(datasetKinds)).size, 39);
for (const id of ["claran", "derm7pt", "msr_daily_activity_3d", "northwestern_ucla", "crysmtm", "freesolv"]) {
  assert(!byId.has(id), id + " remains in the published index");
  assert.equal((await fetch(base + "/datasets/" + id + "/")).status, 404, id + " remains routable");
}
const wesad = byId.get("wesad");
const wesadFields = [
  ["chest_acc", "Inertial Signal", 3, 280, 1 / 140],
  ["chest_ecg", "ECG", 1, 280, 1 / 140],
  ["chest_eda", "General Time Series", 1, 280, 1 / 140],
  ["chest_emg", "EMG", 1, 280, 1 / 140],
  ["chest_resp", "General Time Series", 1, 280, 1 / 140],
  ["chest_temp", "General Time Series", 1, 280, 1 / 140],
  ["wrist_acc", "Inertial Signal", 3, 64, 1 / 32],
  ["wrist_bvp", "General Time Series", 1, 128, 1 / 64],
  ["wrist_eda", "General Time Series", 1, 8, 1 / 4],
  ["wrist_temp", "General Time Series", 1, 8, 1 / 4],
];
assert.deepEqual(wesad.inputs.map(input => [input.field, input.source_modality]),
  wesadFields.map(([field, kind]) => [field, kind]));
assert.deepEqual(wesad.taskDetails[0].inputFields, wesadFields.map(([field]) => field));
const wesadDetail = await (await fetch(base + "/catalog-data/v1/details/wesad.json")).json();
assert.deepEqual(wesadDetail.evaluation.counts, { train: 539, val: 50, test: 152 });
const wesadSamples = await (await fetch(base + "/catalog-data/v1/samples/wesad.json")).json();
assert.deepEqual(wesadSamples.map(sample => sample.split), ["train", "val", "test"]);
assert.deepEqual(wesadSamples.map(sample => sample.label), ["baseline", "stress", "amusement"]);
for (const sample of wesadSamples) {
  assert.equal(sample.targets.condition, sample.label);
  assert.deepEqual(sample.modalities.map(input => input.name), wesadFields.map(([field]) => field));
  for (const [field, , channels, points, timeStep] of wesadFields) {
    const tile = sample.modalities.find(input => input.name === field);
    assert.equal(tile.renderer, "series", field);
    assert.equal(tile.sampleStepSeconds, timeStep, field);
    const [header, ...lines] = tile.content.split("\n").map(line => line.split(","));
    assert.equal(header.length, channels, field);
    assert.equal(lines.length, points, field);
    assert(lines.every(line => line.length === channels && line.every(value => value && Number.isFinite(Number(value)))), field);
  }
}
const tcga = byId.get("tcga_six_omics");
const tcgaFields = ["cnv", "methylation", "mirna", "rnaseq", "rppa", "cell_composition"];
assert.deepEqual(tcga.inputs.map(input => input.field), tcgaFields);
assert.deepEqual(tcga.taskDetails[0].inputFields, tcgaFields);
assert.equal(tcga.taskDetails[0].target, "targets.death_status");
assert.match(tcga.description, /LUAD.*BayesPrism/);
assert.equal(tcga.count, 306);
assert.deepEqual(tcga.splitCounts, { train: 169, val: 76, test: 61 });
const tcgaSamples = await (await fetch(base + "/catalog-data/v1/samples/tcga_six_omics.json")).json();
assert.deepEqual(tcgaSamples.map(sample => sample.split), ["train", "val", "test"]);
for (const sample of tcgaSamples) {
  assert.match(sample.id, /^tcga_six_omics:TCGA-[A-Z0-9]{2}-[A-Z0-9]{4}$/);
  assert.deepEqual(sample.targets, { death_status: sample.label });
  assert([0, 1].includes(sample.label));
  assert.deepEqual(sample.modalities.map(input => input.name), tcgaFields);
  const composition = sample.modalities.find(input => input.name === "cell_composition");
  const previewResponse = await fetch(base + composition.url + ".array.json");
  assert(previewResponse.ok, sample.id);
  const preview = await previewResponse.json();
  assert.deepEqual(preview.shape, [1, 8]);
  assert.equal(preview.values.length, 8);
  assert(preview.values.every(value => Number.isFinite(value) && value >= 0 && value <= 1));
}
for (const [id, field, modality] of [
  ["bidmc", "ecg", "ECG"],
  ["hhar", "accelerometer", "Inertial Signal"],
  ["cy_bench", "weather", "General Time Series"],
]) {
  assert.equal(byId.get(id).inputs.find(input => input.field === field).source_modality, modality);
}
const hashing = byId.get("gse175702");
assert.deepEqual(hashing.inputs.map(input => input.field), ["rna", "protein"]);
const hashingSamples = await (await fetch(base + "/catalog-data/v1/samples/gse175702.json")).json();
for (const sample of hashingSamples) {
  assert.deepEqual(sample.modalities.map(input => input.name).sort(), ["protein", "rna"]);
}
for (const id of ["gdsc2", "ctrp_v2", "ccle_prism_topdr"]) {
  const dataset = byId.get(id);
  const fingerprint = dataset.inputs.find(input => input.field === "fingerprint");
  assert.deepEqual(fingerprint.sourceModalities, ["SMILES"], id);
  assert.equal(fingerprint.inputStructure, "pre_extracted_vector", id);
  assert(fingerprint.preExtracted && fingerprint.name.includes("881") && fingerprint.nameZh.includes("881"), id);
  const detail = await (await fetch(base + "/catalog-data/v1/details/" + id + ".json")).json();
  const preview = detail.previewInputs.find(input => input.field === "fingerprint");
  assert.equal(preview.name, fingerprint.name, id);
  assert.equal(preview.nameZh, fingerprint.nameZh, id);
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--no-sandbox"],
});
const url = slug => base + "/datasets/" + slug + "/";
const ids = ["overview", "preview", "structure", "tasks", "resources"];

async function run(work, opts = {}, language = "zh") {
  const context = await browser.newContext(opts);
  try {
    await context.addInitScript(lang => localStorage.setItem("mb100-language", lang), language);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    await work(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function checkDetail(page, data, language = "zh") {
  const response = await page.goto(url(data.id), { waitUntil: "domcontentloaded" });
  assert.equal(response.status(), 200, data.id);
  await page.locator("[data-section=resources]").waitFor({ timeout: 10000 });
  const v = await page.locator("[data-dataset-template]").evaluate(el => ({
    template: el.dataset.datasetTemplate,
    blocks: [...el.children].map(n => n.dataset.section ?? n.tagName),
    name: el.querySelector("h1")?.textContent,
    introduction: el.querySelector("header p")?.textContent,
    sections: [...el.querySelectorAll("h2")].map(n => n.textContent.trim()),
    rows: [...el.querySelectorAll("[data-section=overview] tbody th")].map(n => n.textContent.trim()),
    structure: [...el.querySelectorAll("[data-section=structure] thead th")].length,
    observedMetrics: [...el.querySelectorAll("[data-task-metric]")].map(n => n.dataset.taskMetric),
    visibleMetrics: [...el.querySelectorAll("[data-task-metric]")].map(n => n.textContent),
    overviewMetric: [...el.querySelectorAll("[data-section=overview] tbody tr")].at(-2).lastElementChild.textContent,
    resources: [...el.querySelectorAll("[data-resource-kind]")].map(n => [n.dataset.resourceKind, n.href]),
    bibtexAfterResources: [...el.querySelector("#resources").children].findIndex(el => el.matches(".catalog-bibtex")) >
      [...el.querySelector("#resources").children].findIndex(el => el.matches(".catalog-resource-cards")),
    inputLabels: Object.fromEntries([...el.querySelectorAll("[data-section=overview] [data-input-field]")]
      .map(n => [n.dataset.inputField, n.textContent])),
    previewLabels: [...el.querySelectorAll("[data-section=preview] article[data-input-field]")]
      .filter(n => n.dataset.inputField === n.dataset.previewItem && n.querySelector("h3"))
      .map(n => [n.dataset.inputField, n.querySelector("h3").firstChild.textContent]),
    extraHeadings: el.querySelectorAll("[data-section=resources] h3, .target-box, .catalog-evaluation, .full-name").length,
    width: document.documentElement.scrollWidth,
    viewport: innerWidth,
  }));
  const zh = language === "zh";
  const inputs = data.inputs.map((_, i) =>
    zh ? "输入" + (i + 1) : "Input " + (i + 1));
  assert.equal(v.template, "v5", data.id);
  assert.deepEqual(v.blocks, ["HEADER", ...ids], data.id);
  assert.equal(v.name, data.name);
  assert.equal(v.introduction, (zh ? data.descriptionZh : data.description) || data.description);
  assert.deepEqual(v.sections, zh ? ["数据预览", "数据结构", "评测任务", "引用与资源"]
    : ["Data Preview", "Dataset Structure", "Benchmark Tasks", "Citation & Resources"], data.id);
  assert.deepEqual(v.rows, zh ? ["领域", "任务", "记录数量", ...inputs, "数据集 ID", "主指标", "许可证"]
    : ["Domain", "Task", "Record count", ...inputs, "Dataset ID", "Main metric", "License"], data.id);
  assert.equal(v.structure, 3, data.id);
  assert.equal(await page.locator("#tasks thead th").count(), 5, data.id);
  assert.deepEqual(v.observedMetrics, data.taskDetails.map(task => task.metric ?? ""), data.id);
  assert(v.visibleMetrics.every(Boolean), data.id);
  assert(v.observedMetrics.every(Boolean), data.id + " has a task without a primary metric");
  if (data.metric) {
    assert.equal(v.overviewMetric, data.metric, data.id);
    assert.equal(v.visibleMetrics[data.taskDetails.findIndex(task => task.id === data.defaultTask)], data.metric, data.id);
  }
  assert(v.resources.length <= 5, data.id);
  assert.equal(new Set(v.resources.map(([, href]) => href)).size, v.resources.length, data.id);
  for (const kind of ["book", "code", "database"]) assert(v.resources.filter(([key]) => key === kind).length <= 2, data.id);
  if (await page.locator("#resources .catalog-bibtex").count()) assert(v.bibtexAfterResources, data.id);
  for (const [field, label] of v.previewLabels) assert.equal(label, v.inputLabels[field], data.id + "/" + field);

  assert.deepEqual(await page.locator("[data-task-id]").evaluateAll(nodes => nodes.map(node => node.dataset.taskId)),
    (data.taskDetails ?? []).map(task => task.id), data.id);
  assert.equal(v.extraHeadings, 0, data.id);
  assert(!/[()（）]/.test(v.name), data.id + " contains a parenthetical title");
  if (v.viewport <= 400) assert(v.width <= v.viewport + 1, data.id + " has horizontal overflow");
}

try {
  await run(async page => {
    const requests = [];
    page.on("request", r => requests.push(new URL(r.url()).pathname));
    await page.goto(base + "/datasets/?q=bigclonebench", { waitUntil: "domcontentloaded" });
    const item = page.getByRole("link", { name: /BigCloneBench/ }).first();
    await item.waitFor();
    assert(!requests.some(path => /\/catalog-data\/v1\/(details|samples)\//.test(path)));
    await page.route("https://datasets-server.huggingface.co/first-rows?**", route => route.fulfill({
      status: 200, contentType: "application/json", json: { rows: [
        {row: {func1: "void left() {}", func2: "void right() {}"}, truncated_cells: []},
        {row: {func1: "void other() {}", func2: "void next() {}"}, truncated_cells: []},
      ]},
    }));
    await item.click();
    const view = page.locator("[data-section=preview]");
    await view.getByText("void left() {}").waitFor();
    await view.getByText("void right() {}").waitFor();
    assert.equal(await view.locator("iframe, a, .catalog-external").count(), 0);
    await view.locator(".segmented button").last().click();
    await view.getByText("void other() {}").waitFor();
  });

  for (const language of ["zh", "en"]) {
    await run(async page => {
      const responses = new Map();
      page.on("response", response => responses.set(new URL(response.url()).pathname, response.ok()));
      await checkDetail(page, tcga, language);
      const view = page.locator("[data-section=preview]");
      for (const [index, sample] of tcgaSamples.entries()) {
        await view.locator(".catalog-sample-count").getByText((index + 1) + " / 3").waitFor();
        for (const field of sample.modalities) {
          await view.locator(`article[data-input-field="${field.name}"] h3`).waitFor();
          const asset = field.url + ".array.json";
          if (!responses.has(asset)) {
            await page.waitForResponse(response => new URL(response.url()).pathname === asset);
          }
          assert.equal(responses.get(asset), true, asset);
        }
        await view.getByRole("heading", {
          name: language === "zh" ? /细胞组成（RNA 测序去卷积）/ : /Cell composition.*RNA-seq deconvolution/,
        }).waitFor();
        if (index < tcgaSamples.length - 1) await view.locator(".segmented button").last().click();
      }
    }, { viewport: { width: 390, height: 844 } }, language);
  }

  for (const language of ["zh", "en"]) {
    await run(async page => {
      await checkDetail(page, wesad, language);
      const zh = language === "zh";
      const view = page.locator("[data-section=preview]");
      for (const [index, sample] of wesadSamples.entries()) {
        await view.getByText(zh ? sample.labelNoteZh : sample.labelNoteEn, {exact: true}).waitFor();
        for (const [field, , channels] of wesadFields) {
          const chart = view.locator('article[data-input-field="' + field + '"] svg.catalog-curve');
          await chart.getByText(zh ? "相对时间（秒）" : "Elapsed time (s)", {exact: true}).waitFor();
          assert.equal(await chart.locator("polyline").count(), channels, field);
        }
        if (index < wesadSamples.length - 1) await view.locator(".segmented button").last().click();
      }
    }, { viewport: { width: 390, height: 844 } }, language);
  }

  await run(async page => {
    await page.goto(url("astrom3"), { waitUntil: "domcontentloaded" });
    const view = page.locator("[data-section=preview]");
    await view.locator(".catalog-curve").nth(1).waitFor();
    await view.getByText(/J184120/).waitFor();
    await view.locator(".segmented button").last().click();
    await view.getByText(/J233021/).waitFor();
  }, { viewport: { width: 390, height: 844 } });

  await run(async page => {
    const target = "**/details/bidmc.json";
    await page.route(target, route => route.fulfill({ status: 503 }));
    await page.goto(url("bidmc"), { waitUntil: "domcontentloaded" });
    const retry = page.locator("[data-dataset-template] [role=alert] button");
    await retry.waitFor();
    await page.unroute(target);
    await retry.click();
    await page.locator("[data-section=resources]").waitFor();
  });

  for (const lang of ["zh", "en"]) {
    await run(async page => {
      const zh = lang === "zh";
      let search = new URLSearchParams({ modalities: "3D point cloud" });
      await page.goto(base + "/datasets/?" + search);
      let totals = page.locator(".result-line [role=status]");
      await totals.waitFor();
      const pointClouds = datasets.filter(dataset => datasetKinds(dataset).includes("3D point cloud"));
      assert.equal(await totals.getAttribute("data-dataset-count"), String(catalogGroups(pointClouds).length));
      await page.getByRole("link", { name: /BAMspecies/i }).waitFor();
      search = new URLSearchParams({domain:"商业与经济",task:"Classification"});
      await page.goto(base + "/datasets/?" + search);
      totals = page.locator(".result-line [role=status]");
      await totals.waitFor();
      const matching = datasets.filter(dataset => dataset.domain === "商业与经济" && datasetTasks(dataset).includes("Classification"));
      assert(matching.length >= 2);
      assert.equal(await totals.getAttribute("data-dataset-count"), String(catalogGroups(matching).length));
      await page.getByRole("link", { name: /Kickstarter/i }).waitFor();

      for (const [id, kind, inputCount] of [
        ["uci_gas_sensor_drift", zh ? "通用时间序列" : "general time series", 16],
        ["uci_air_quality", zh ? "属性字段" : "attributes", 2],
      ]) {
        const data = byId.get(id);
        assert.equal(data.inputs.length, inputCount, id);
        assert.equal(datasetKinds(data).length, 1, id);
        const search = new URLSearchParams({q: data.name});
        await page.goto(base + "/datasets/?" + search, {waitUntil: "domcontentloaded"});
        const card = page.locator(".dataset-card").filter({has: page.getByRole("heading", {name: data.name, exact: true})});
        const quantity = card.getByText(zh ? "模态" : "Modalities", {exact: true}).locator("..").locator("dd");
        await quantity.waitFor();
        assert.equal(await quantity.innerText(), "1", id);
        search.set("view", "table");
        await page.goto(base + "/datasets/?" + search, {waitUntil: "domcontentloaded"});
        const row = page.locator(".dataset-table tbody tr").filter({has: page.getByRole("link", {name: data.name, exact: true})});
        const cell = row.getByRole("cell").nth(1);
        await cell.waitFor();
        assert.equal((await cell.innerText()).toLowerCase(), kind, id);
        await checkDetail(page, data, lang);
      }

      for (const id of ["bamspecies", "uci_wisdm"]) {
        const data = byId.get(id);
        await checkDetail(page, data, lang);
        const preview = page.locator("[data-section=preview]");
        await preview.locator("article").first().waitFor();
        assert.equal(await preview.locator("article[data-input-field]").count(), data.inputs.length);
        const first = page.locator("[data-task-id]").first();
        await first.getByText(data.taskDetails[0].inputFields[0], { exact: true }).first().waitFor();
      }

      await page.route("**/details/uci_wisdm.json", async route => {
        const detail = await (await route.fetch()).json();
        detail.preview.kind = "unavailable";
        await route.fulfill({ json: detail });
      });
      await checkDetail(page, byId.get("uci_wisdm"), lang);
      const preview = page.locator("[data-section=preview]");
      assert.equal(await preview.locator("article").count(), 0);
      const structure = preview.getByRole("link", {name: zh ? "查看数据结构" : "View dataset structure"});
      assert.equal(await structure.getAttribute("href"), "#structure");
      await structure.click();
      assert.equal(new URL(page.url()).hash, "#structure");
      assert(await page.locator("#structure[data-section=structure] tbody tr").count() > 0);
    }, { viewport: { width: 390, height: 844 } }, lang);
  }

  for (const lang of ["zh", "en"]) {
    await run(async page => {
      await checkDetail(page, datasets.find(x => x.id === "fourmula_tiny"), lang);
      await page.locator('[data-preview-item="lyrics"] pre').waitFor();
      await page.locator('[data-preview-item="mel_spectrogram"]').waitFor();
      assert.equal(await page.locator(".catalog-preview-grid article").count(), 2);
      await checkDetail(page, datasets.find(x => x.id === "algolabel"), lang);
      await page.locator("[data-section=preview] pre").first().waitFor();
      assert.equal(await page.locator(".catalog-preview-grid article").count(), 2);
    }, { viewport: { width: 390, height: 844 } }, lang);
  }
  await run(async page => {
    await checkDetail(page, datasets.find(x => x.id === "bidmc"));
    const cards = page.locator("[data-section=resources] .catalog-resource-card");
    assert.deepEqual(await cards.allTextContents(), ["PhysioNet · v1.0.0", "数据集论文"]);
    assert.equal(await cards.first().getAttribute("href"), "https://physionet.org/content/bidmc/1.0.0/");
    assert.equal(await cards.first().getAttribute("target"), "_blank");
    assert.equal(await cards.locator("svg").count(), 4);
    if (process.env.CATALOG_RESOURCE_SCREENSHOT) await page.locator("[data-section=resources]").screenshot({
      path: process.env.CATALOG_RESOURCE_SCREENSHOT,
    });
    await checkDetail(page, datasets.find(x => x.id === "algolabel"));
    const view = page.locator("[data-section=resources]");
    const bibtex = await view.locator(".catalog-bibtex pre").textContent();
    assert.match(bibtex, /iacob2020algolabel/);
    const clipboard = view.getByRole("button", {name: "复制引用"});
    await clipboard.click();
    await view.getByRole("button", {name: "引用已复制"}).waitFor();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), bibtex);
  }, {viewport:{width: 390,height:844}, permissions:["clipboard-read","clipboard-write"]});

  let next = 0;
  await Promise.all(Array.from({ length: 5 }, () => run(async page => {
    while (next < datasets.length) {
      const data = datasets[next++];
      await checkDetail(page, data);
    }
  })));
  console.log(`Exact visible template matched on ${datasets.length} routes; Chinese and English mobile, sample switching, retry and uniform upstream samples passed`);
} finally {
  await browser.close();
}
