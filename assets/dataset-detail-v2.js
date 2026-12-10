// The only dataset detail template. Data and preview presentation are selected
// through the public catalogue, never through the current page URL.
const base = new URL("../catalog-data/v1/", import.meta.url);
const requests = new Map();

export function catalogJSON(path) {
  if (!requests.has(path)) {
    const request = fetch(new URL(path, base)).then(response => {
      if (!response.ok) throw new Error("Catalogue request failed");
      return response.json();
    });
    requests.set(path, request);
    request.catch(() => requests.delete(path));
  }
  return requests.get(path);
}

export function createDatasetDetail({
  jsx: h, jsxs: hs, Fragment, useState, useEffect, useLanguage,
  Link, getBack, domainIcons, DomainIcon, BackIcon, OverviewIcon,
  PreviewIcon, StructureIcon, PrevIcon, NextIcon, licenseSlug,
  formatCount, formatInput, formatLabel, MediaPreview,
}) {
  function useJSON(path) {
    const [result, setResult] = useState({});
    const [attempt, retry] = useState(0);
    useEffect(() => {
      if (!path) return;
      let active = true;
      catalogJSON(path).then(
        data => { if (active) setResult({ path, data }); },
        error => { if (active) setResult({ path, error }); },
      );
      return () => { active = false; };
    }, [path, attempt]);
    return {
      ...(result.path === path ? result : {}),
      retry: () => { setResult({}); retry(x => x + 1); },
    };
  }

  function Status({ result }) {
    const { language } = useLanguage();
    const zh = language === "zh";
    if (!result.error) return h("p", { role: "status", className: "detail-note", children: zh ? "正在加载…" : "Loading…" });
    return hs("p", { role: "alert", className: "detail-note", children: [
      zh ? "暂时无法加载。 " : "Could not load this content. ",
      h("button", { type: "button", className: "button", onClick: result.retry, children: zh ? "重试" : "Retry" }),
    ] });
  }

  function Section({ title, icon: Icon, extra = null, children, id }) {
    return hs("section", { className: "detail-section", "data-section": id, children: [
      hs("div", { className: "section-heading", children: [
        hs("h2", { children: [Icon ? h(Icon, { size: 18 }) : null, " ", title] }), extra,
      ] }), children,
    ] });
  }

  function Rows({ items }) {
    return h("div", { className: "table-scroll", children: h("table", { className: "detail-table overview-table",
      children: h("tbody", { children: items.map(([label, value], i) => hs("tr", { children: [
        h("th", { scope: "row", children: label }), h("td", { children: value }),
      ] }, i)) }),
    }) });
  }

  function Header({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const [icon, color] = domainIcons[data.domain] ?? ["database", "blue"];
    return hs(Fragment, { children: [
      h("nav", { className: "breadcrumb", "aria-label": t("Breadcrumb"), children: hs(Link, {
        to: getBack(), children: [h(BackIcon, { size: 15 }), " ", zh ? "返回数据集列表" : "Back to datasets"],
      }) }),
      hs("section", { className: "detail-header", children: [
        h("div", { className: "detail-header-top", children: hs("div", { className: "detail-identity", children: [
          h("span", { className: "domain-icon " + color, children: h(DomainIcon, { icon, size: 25 }) }),
          hs("div", { children: [
            h("div", { className: "detail-title", children: h("h1", { children: data.name }) }),
          ] }),
        ] }) }),
        h("p", { children: (zh ? data.descriptionZh : data.description) ?? data.description }),
      ] }),
    ] });
  }

  function Overview({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const find = (en, cn) => zh ? cn : en;
    const pairs = Object.entries(data.metrics.primaryMetricLabelByTask ?? {});
    const metrics = data.metrics.supplementaryMetricLabels ?? [];
    const metricNote = data.metrics.metricNote?.[language] ?? data.metrics.metricNote?.en;
    const taskLabel = (data.tasks?.length ? data.tasks : [data.task]).map(t).join(" / ");
    const methods = data.evaluation;
    const summary = zh ? methods.summaryZh ?? methods.summaryEn : methods.summaryEn ?? methods.summaryZh;
    const notes = zh ? methods.notesZh ?? methods.notesEn : methods.notesEn ?? methods.notesZh;
    const counts = methods.counts ? ["train", "val", "test"].map(k => Number.isFinite(methods.counts[k]) ? methods.counts[k].toLocaleString() : "—").join(" / ") : methods.split;
    const empty = () => h("span", { className: "catalog-empty", children: find("Not provided", "未提供") });
    const rows = [
      [t("Domain"), t(data.domain)], [t("Task"), taskLabel], [t("Samples"), t(formatCount(data, language))],
      [t("Modalities"), [...new Set(data.inputs.map(input => input.kind))].map(t).join(" + ") || empty()],
      [find("Input fields", "输入字段"), data.inputs.length ? h("ul", { className: "catalog-inputs", children:
        data.inputs.map((input, index) => h("li", { children: formatInput(input, t) + (input.field ? " · " + input.field : "") }, index)),
      }) : empty()],
      [t("Dataset ID"), h("code", { children: data.id })],
      [find("Full name", "全称"), data.full || empty()],
      [find("Main metric", "主指标"), data.metric ?? t("Not configured")],
      [find("Metrics by task", "各任务主指标"), pairs.length ? pairs.map(([key, metric]) => key + ": " + metric).join(" · ") : empty()],
      [find("Supplementary metrics", "辅助指标"), metrics.length ? metrics.join(", ") : empty()],
      [find("Metric notes", "指标口径"), metricNote ?? empty()],
      [t("License"), data.license ? h(Link, { className: "detail-link", to: "/licenses/" + licenseSlug(data.license), children: t(data.license) }) : t("Not confirmed")],
    ];
    const splitRows = [
      [find("Default task", "默认任务"), methods.task || empty()],
      [find("Default protocol", "默认划分协议"), methods.protocol || empty()],
      [find("Split method", "划分方法"), summary || empty()],
      [find("Train / validation / test", "训练 / 验证 / 测试"),
        methods.scopeUnverified ? find("Counts not verified for the full default split", "未核实默认划分的完整数量") : (counts || t("Not confirmed"))],
      [find("Classes", "类别"), methods.classLabels.length ? methods.classLabels.join(" · ") : empty()],
      [find("Source download size", "原始下载大小"), methods.downloadSize || empty()],
      [find("Notes", "备注"), notes || empty()],
    ];
    return hs(Section, { id: "overview", title: t("Dataset Overview"), icon: OverviewIcon, children: [
      h(Rows, { items: rows }),
      hs("details", { className: "catalog-evaluation", children: [
        h("summary", { children: find("Task and split", "任务与划分") }),
        h(Rows, { items: splitRows }),
      ] }),
    ] });
  }

  function ExternalPreview({ preview }) {
    const { language } = useLanguage();
    const zh = language === "zh";
    const [show, setShow] = useState(false);
    const id = preview.dataset;
    if (preview.provider !== "hf-dataset-viewer" || !/^[\w.-]+\/[\w.-]+$/.test(id)) return null;
    const url = "https://huggingface.co/datasets/" + id;
    return hs("div", { className: "catalog-external", children: [
      preview.scope === "upstream_clone_pairs" && h("p", { className: "detail-note", children: zh
        ? "发布方样本中的 func1、func2 是 Java 函数，label 是克隆标签。预览使用上游划分，不是 AppleBench 的重新划分。"
        : "func1 and func2 are Java functions; label marks clone pairs. This is the upstream split, not the AppleBench split." }),
      h("a", { className: "detail-link", href: url + "/viewer", target: "_blank", rel: "noreferrer",
        children: zh ? "在 Hugging Face 打开原始样本 ↗" : "Open upstream samples on Hugging Face ↗" }),
      show ? h("iframe", { className: "catalog-external-frame", src: url + "/embed/viewer", loading: "lazy",
        title: zh ? "上游样本浏览器" : "Upstream dataset viewer", referrerPolicy: "no-referrer",
        sandbox: "allow-scripts allow-same-origin allow-popups" })
        : h("button", { type: "button", className: "button", onClick: () => setShow(true),
          children: zh ? "在此页加载原始样本" : "Load upstream samples here" }),
      preview.scope === "upstream_clone_pairs" && hs("details", { children: [
        h("summary", { children: zh ? "查看手写格式示例（非原始样本）" : "Show handwritten format example (not source data)" }),
        h("pre", { className: "real-text", children: "func1: int twice(int n) { return n * 2; }\nfunc2: int doubleValue(int x) { return x + x; }\nlabel: true" }),
      ] }),
    ] });
  }

  function Curve({ modality, input }) {
    const { language } = useLanguage();
    const zh = language === "zh";
    const paired = modality.renderer === "paired-array";
    const url = paired ? modality.url + ".array.json" : modality.url;
    const [points, setPoints] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
      const controller = new AbortController();
      const parse = async response => {
        if (!response.ok) throw new Error("Missing preview resource");
        if (paired) {
          const data = await response.json();
          if (data.shape?.length !== 2 || data.shape[1] !== 2 || !Array.isArray(data.values)) throw new Error("Not a paired spectrum");
          return data.values.reduce((pairs, v, i, all) => { if (i % 2 === 0) pairs.push([v, all[i + 1]]); return pairs; }, []);
        }
        return (await response.text()).trim().split(/\r?\n/).slice(2)
          .map(line => line.trim().split(/\s+/).slice(0, 2).map(value => Number(value)));
      };
      fetch(url, { signal: controller.signal }).then(parse).then(records => {
        const valid = records.filter(pair => pair.length === 2 && pair.every(Number.isFinite)).sort((a, b) => a[0] - b[0]);
        if (!controller.signal.aborted) valid.length > 1 ? setPoints(valid) : setFailed(true);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
      return () => controller.abort();
    }, [url, paired]);
    if (failed) return h(MediaPreview, { m: modality, displayName: input?.name });
    const title = paired ? (zh ? "恒星光谱" : "Stellar spectrum") : (zh ? "光变曲线" : "Light curve");
    if (!points) return hs(Fragment, { children: [h("h3", { children: title }), h(Status, { result: {} })] });
    const x0 = points[0][0], x1 = points.at(-1)[0];
    const lo = Math.min(...points.map(pair => pair[1])), hi = Math.max(...points.map(pair => pair[1]));
    const place = ([x, y]) => [44 + 306 * (x - x0) / (x1 - x0 || 1), 18 + 139 * (paired ? hi - y : y - lo) / (hi - lo || 1)];
    const plotted = points.map(place);
    const axis = paired ? (zh ? "波长" : "Wavelength") : (zh ? "观测时间（HJD）" : "Time (HJD)");
    const range = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });
    return hs(Fragment, { children: [
      h("h3", { children: modality.previewTitle ? title + " · " + modality.previewTitle : title }),
      hs("svg", { viewBox: "0 0 365 197", className: "catalog-curve", role: "img", "aria-label": title,
        children: [
          h("path", { d: "M44 18V157H350", fill: "none", stroke: "currentColor", opacity: .45 }),
          paired ? h("polyline", { points: plotted.map(p => p.map(x => x.toFixed(1)).join(",")).join(" "), fill: "none", stroke: "var(--catalog-chart, #357edd)", strokeWidth: 1.35 })
            : plotted.map(([cx, cy], i) => h("circle", { cx, cy, r: 2.2, fill: "var(--catalog-chart, #357edd)", opacity: .8,
              children: h("title", { children: points[i].join(" / ") }) }, i)),
          h("text", { x: 40, y: 13, textAnchor: "end", children: range(paired ? hi : lo) }),
          h("text", { x: 40, y: 156, textAnchor: "end", children: range(paired ? lo : hi) }),
          h("text", { x: 44, y: 173, children: range(x0) }),
          h("text", { x: 351, y: 173, textAnchor: "end", children: range(x1) }),
          h("text", { x: 196, y: 192, textAnchor: "middle", children: axis }),
        ],
      }),
      h("small", { children: paired ? (zh ? "显示预览文件中的波长范围。" : "Shows the wavelength range included in the preview file.")
        : (zh ? "纵轴为星等；数值越小，天体越亮。" : "The y-axis shows magnitude; smaller values are brighter.") }),
    ] });
  }

  function Samples({ data }) {
    const { language, t } = useLanguage();
    const preview = data.preview;
    const result = useJSON(["local", "unpaired"].includes(preview.kind) ? "samples/" + data.id + ".json" : null);
    const [index, setIndex] = useState(0);
    const records = result.data;
    const sample = records?.[index];
    const nameOf = name => data.inputs.find(input => input.field === name)?.name ?? name;
    const controls = hs("div", { className: "catalog-sample-controls", children: [
      h("span", { className: "catalog-sample-count", "aria-live": "polite", children: sample ? (index + 1) + " / " + records.length : "—" }),
      hs("div", { className: "segmented", children: [
        h("button", { type: "button", "aria-label": t("Previous sample"), disabled: !sample || index === 0,
          onClick: () => setIndex(x => x - 1), children: h(PrevIcon, { size: 16 }) }),
        h("button", { type: "button", "aria-label": t("Next sample"), disabled: !sample || index >= records.length - 1,
          onClick: () => setIndex(x => x + 1), children: h(NextIcon, { size: 16 }) }),
      ] }),
    ] });
    const label = sample?.displayLabel ?? sample?.label ?? sample?.targets;
    const zh = language === "zh";
    const unavailable = preview.reason[language] ?? t("No verified paired sample is available.");
    const labelMissing = zh ? "未提供可在本页核验的样本标签。" : "No verified sample label is displayed on this page.";
    const byField = new Map(sample?.modalities.map((entry, i) => [entry.name, i]) ?? []);
    const inputs = data.inputs.map(input => {
      const slot = byField.get(input.field);
      return { input, value: typeof slot === "number" ? sample.modalities[slot] : null };
    });
    const consumed = new Set(inputs.flatMap(({value}) => value ? [value] : []));
    for (const value of sample?.modalities ?? []) {
      if (!consumed.has(value)) inputs.push({ input: { field: value.name, name: nameOf(value.name) }, value });
    }
    // Do not imply that the standalone AstroM3 preview forms a multimodal pair.
    const shownInputs = preview.kind === "unpaired" ? inputs.filter(({value}) => value) : inputs;
    const useViewer = preview.kind === "external";
    const loading = ["local", "unpaired"].includes(preview.kind) && !records;
    const tiles = h("div", { className: "sample-grid catalog-preview-grid", children: shownInputs.map(({input, value}, i) =>
      h("article", { className: "real-modality", children: value ? (
        value.renderer && value.url
          ? h(Curve, { modality: value, input })
          : h(MediaPreview, { m: value, displayName: input.name })
      ) : hs(Fragment, { children: [
        h("h3", { children: t(input.name || input.kind || input.field) }),
        h("p", { className: "catalog-empty", children: useViewer ? (zh ? "见上游预览。" : "See the upstream preview.")
          : (zh ? "暂无可公开预览的样本。" : "No public sample preview available.") }),
      ] }) }, `${index}:${i}`)) });
    return hs(Section, { id: "preview", title: t("Sample Preview"), icon: PreviewIcon, extra: controls, children: [
      h("div", { className: "catalog-preview-body", children: hs(Fragment, { children: [
        useViewer ? h(ExternalPreview, { preview })
          : loading ? h(Status, { result })
          : (!sample || preview.kind === "unpaired") ? h("p", { className: "detail-note", children: unavailable }) : null,
        tiles,
        ...(sample?.notes ?? []).filter(note => note && note !== "Preview shows available manifest inputs.")
          .map((note, i) => h("p", { className: "detail-note", children: t(note) }, i)),
      ] }) }),
      hs("div", { className: "target-box", children: [
        h("h3", { children: t("Target / Labels") }),
        label != null && preview.kind !== "unpaired" ? h("pre", { className: "real-text", children: formatLabel(label, t, language) })
          : h("p", { className: "catalog-empty", children: (zh ? sample?.labelNoteZh : sample?.labelNoteEn) ?? labelMissing }),
      ] }),
    ] });
  }

  function Structure({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const declared = data.structure.length === 0;
    const fields = declared ? data.inputs.map(input => ({
      field: input.field, type: t(input.kind), description: input.name,
    })) : data.structure;
    return hs(Section, { id: "structure", title: t("Dataset Structure"), icon: StructureIcon, children: [
      declared && h("p", { className: "detail-note", children: zh
        ? "以下是目录声明的输入字段，尚未核实完整导出结构。"
        : "These fields come from the catalogue's input declarations; the full export schema has not been verified." }),
      h("div", { className: "table-scroll", children: hs("table", { className: "detail-table", children: [
        h("thead", { children: h("tr", { children: ["Field", "Type", "Description"].map(label =>
          h("th", { scope: "col", children: t(label) }, label)) }) }),
        h("tbody", { children: (fields.length ? fields : [{}]).map((field, i) => hs("tr", { children: [
          h("td", { children: h("code", { children: field.field ?? "—" }) }),
          h("td", { children: field.type === "NoneType" ? "—" : field.type ?? "—" }),
          h("td", { children: zh && field.descriptionZh ? field.descriptionZh : t(field.description ?? "—") }),
        ] }, i)) }),
      ] }) }),
    ] });
  }

  function Citation({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const find = (en, cn) => zh ? cn : en;
    const groups = { source: [], paper: [], code: [], other: [] };
    for (const resource of data.resources) {
      const { kind, url, label } = resource;
      const key = kind === "paper" ? "paper" : ["github", "code"].includes(kind) ? "code"
        : ["source", "dataset", "homepage"].includes(kind) || /recorded source|dataset|download/i.test(label ?? "") ? "source" : "other";
      if (!groups[key].some(r => r.url === url)) groups[key].push(resource);
    }
    const items = Object.entries({
      source: find("Data sources", "数据来源"), paper: find("Papers", "论文"),
      code: find("Source code", "源代码"), other: find("Other resources", "其他资源"),
    }).map(([key,label]) => [label, groups[key].length ? h("ul", {
      className: "catalog-resources", children: groups[key].map(({url,label}, i) => h("li", {
        children: h("a", { className: "detail-link", href: url, target: "_blank", rel: "noreferrer",
          children: t(label ?? "Related resource") + " · " + new URL(url).hostname,
        }),
      }, i)),
    }) : h("span", { className: "catalog-empty", children: find("Not provided", "未提供") })]);
    return hs(Section, { id: "resources", title: find("Citation & Resources", "引用与资源"), children: [
      hs("div", { className: "catalog-citation", children: [
        h("h3", { children: "BibTeX" }),
        data.citation ? h("pre", { className: "real-text", children: data.citation })
          : h("p", { className: "catalog-empty", children: find("No BibTeX citation is recorded.", "未提供 BibTeX。") }),
      ] }),
      h(Rows, { items }),
    ] });
  }

  return function DatasetDetail({ d }) {
    const result = useJSON("details/" + d.id + ".json");
    const data = result.data;
    return hs("main", { className: "container detail", "data-dataset-template": "v2", children: [
      h(Header, { data: data ?? d }),
      data ? hs(Fragment, { children: [
        h(Overview, { data }), h(Samples, { data }, data.id),
        h(Structure, { data }), h(Citation, { data }),
      ] }) : h(Status, { result }),
    ] });
  };
}
