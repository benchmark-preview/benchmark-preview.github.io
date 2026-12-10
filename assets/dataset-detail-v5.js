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
  Link, domainIcons, DomainIcon,
  PreviewIcon, StructureIcon, PrevIcon, NextIcon, licenseSlug,
  formatCount, formatInput, MediaPreview,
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
    const { language } = useLanguage();
    const [icon, color] = domainIcons[data.domain] ?? ["database", "blue"];
    return hs("header", { className: "detail-header", children: [
      h("div", { className: "detail-header-top", children: hs("div", { className: "detail-identity", children: [
        h("span", { className: "domain-icon " + color, children: h(DomainIcon, { icon, size: 25 }) }),
        h("div", { className: "detail-title", children: h("h1", { children: data.name }) }),
      ] }) }),
      h("p", { children: (language === "zh" ? data.descriptionZh : data.description) || data.description }),
    ] });
  }

  function Overview({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const local = (en, cn) => zh ? cn : en;
    const modalities = new Map();
    for (const input of data.inputs) {
      if (!modalities.has(input.kind)) modalities.set(input.kind, new Set());
      const descriptions = modalities.get(input.kind);
      const modality = t(input.kind);
      const formatted = formatInput(input, t);
      const name = input.name ? t(input.name) : "";
      if (formatted !== modality) descriptions.add(formatted);
      else if (name && name.toLowerCase() !== modality.toLowerCase()) descriptions.add(name);
    }
    const modalityRows = [...modalities].map(([kind, descriptions], index) => {
      const title = t(kind);
      const values = [...descriptions].map(value => value.startsWith(title + " (") && value.endsWith(")")
        ? value.slice(title.length + 2, -1) : value);
      return [local("Modality " + (index + 1), "模态" + (index + 1)), values.length
        ? title + local(" (", "（") + [...new Set(values)].join(local("; ", "；")) + local(")", "）") : title];
    });
    // Keep the label and stable position even when the catalogue has no value.
    const rows = [
      [local("Domain", "领域"), t(data.domain)],
      [local("Task", "任务"), (data.tasks?.length ? data.tasks : [data.task]).filter(Boolean).map(t).join(" / ") || local("Not confirmed", "未确认")],
      [local("Record count", "记录数量"), t(formatCount(data, language))],
      ...modalityRows,
      [local("Dataset ID", "数据集 ID"), h("code", { children: data.id })],
      [local("Main metric", "主指标"), data.metric ?? t("Not configured")],
      [local("License", "许可证"), data.license ? h(Link, {
        className: "detail-link", to: "/licenses/" + licenseSlug(data.license), children: t(data.license),
      }) : t("Not confirmed")],
    ];
    return h("section", { className: "detail-section", "data-section": "overview",
      "aria-label": local("Dataset information", "数据集信息"), children: h(Rows, { items: rows }) });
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

  function usePreviewRecords(data) {
    const kind = data.preview.kind;
    const manifest = useJSON(["local", "unpaired"].includes(kind) ? "samples/" + data.id + ".json" : null);
    const source = manifest.data?.source;
    // A preview manifest can contain rows or describe an upstream JSON source.
    // It is independent of the route, modality, and components that render it.
    const upstream = useJSON(source?.url ?? null);
    if (!source) return manifest;
    if (upstream.error || !upstream.data) return upstream;
    const columns = Array.isArray(source.columns) ? source.columns : [];
    const rows = source.format === "rows" && Array.isArray(upstream.data.rows) ? upstream.data.rows : [];
    const dataRows = columns.length ? rows.flatMap(({ row, truncated_cells }) => {
      if (!columns.every(({field}) => typeof row?.[field] === "string" && row[field].trim() &&
        !truncated_cells?.includes(field))) return [];
      return [{
        modalities: columns.map(({id, field}) => ({
          name: id, status: "inline", content: row[field], extension: "",
        })),
      }];
    }).slice(0, 3) : [];
    return {data: dataRows};
  }


  function Series({ modality }) {
    const { language } = useLanguage();
    const zh = language === "zh";
    const [series, setSeries] = useState(null);
    const [error, setError] = useState(false);
    useEffect(() => {
      let active = true;
      const parseCSV = text => {
        const lines = text.trim().split(/\r?\n/).filter(Boolean);
        if (lines.length < 2) throw new Error("not a series");
        const header = lines[0].split(',').map(x => x.trim());
        const rows = lines.slice(1).map(line => line.split(',').map(x => x.trim()));
        const numeric = header.map((_, i) =>
          rows.filter(r => r[i] !== "" && Number.isFinite(Number(r[i]))).length >= Math.max(2, rows.length * 0.5));
        const cols = header.map((h, i) => i).filter(i => numeric[i]).slice(0, 6);
        if (!cols.length) throw new Error("no numeric columns");
        const points = rows.map((r, x) => ({ x, values: cols.map(i => r[i] === "" ? null : Number(r[i])) }))
          .filter(p => p.values.some(v => v !== null));
        return { labels: cols.map(i => header[i]), points };
      };
      const parseArray = data => {
        let values = data.values;
        if (!Array.isArray(values)) throw new Error("no values");
        if (Array.isArray(values[0])) values = values.map(v => v[0]);
        return { labels: ["value"], points: values.map((v, x) => ({ x, values: [Number.isFinite(v) ? v : null] })) };
      };
      const load = async () => {
        if (modality.content) return parseCSV(modality.content);
        if (!modality.url) throw new Error("no content");
        const response = await fetch(modality.url.endsWith(".array.json") ? modality.url : modality.url + ".array.json");
        if (!response.ok) throw new Error("missing series");
        return parseArray(await response.json());
      };
      load().then(value => { if (active) setSeries(value); }, () => { if (active) setError(true); });
      return () => { active = false; };
    }, [modality]);
    if (error) return h(MediaPreview, { m: modality });
    if (!series) return hs(Fragment, { children: [h("h3", { children: zh ? "时间序列" : "Time series" }), h(Status, { result: {} })] });
    const maxPoints = 300;
    const points = series.points.length > maxPoints
      ? series.points.filter((_, i) => i % Math.ceil(series.points.length / maxPoints) === 0)
      : series.points;
    const n = points.length;
    const values = points.flatMap(p => p.values).filter(v => v !== null);
    const lo = Math.min(...values), hi = Math.max(...values);
    const x = i => 44 + 306 * (n <= 1 ? 0 : i / (n - 1));
    const y = v => 18 + 139 * (hi === lo ? 0.5 : (hi - v) / (hi - lo));
    const colors = ["#357edd", "#d64545", "#2f9e44", "#9c36b5", "#e67700", "#0b7285"];
    return hs(Fragment, { children: [
      h("h3", { children: modality.previewTitle || (zh ? "时间序列" : "Time series") }),
      hs("svg", { viewBox: "0 0 365 197", className: "catalog-curve", role: "img",
        "aria-label": zh ? "时间序列预览" : "Time series preview", children: [
          h("path", { d: "M44 18V157H350", fill: "none", stroke: "currentColor", opacity: .45 }),
          ...series.labels.map((label, c) => {
            const coords = points.map((p, i) => p.values[c] === null ? null : [x(i), y(p.values[c])]).filter(Boolean);
            if (coords.length < 2) return null;
            return h("polyline", { points: coords.map(([cx, cy]) => cx.toFixed(1) + "," + cy.toFixed(1)).join(" "),
              fill: "none", stroke: colors[c % colors.length], strokeWidth: 1.25 });
          }),
          h("text", { x: 40, y: 13, textAnchor: "end", children: Number(hi).toPrecision(4) }),
          h("text", { x: 40, y: 156, textAnchor: "end", children: Number(lo).toPrecision(4) }),
          h("text", { x: 44, y: 173, children: "0" }),
          h("text", { x: 351, y: 173, textAnchor: "end", children: String(n - 1) }),
          h("text", { x: 196, y: 192, textAnchor: "middle", children: zh ? "样本点" : "sample" }),
        ] }),
      h("small", { children: series.labels.slice(0, 6).join(" · ") }),
    ] });
  }

  function Samples({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const preview = data.preview;
    const result = usePreviewRecords(data);
    const [index, setIndex] = useState(0);
    const records = result.data;
    const sample = records?.[index];
    const controls = records?.length > 1 ? hs("div", { className: "catalog-sample-controls", children: [
      h("span", { className: "catalog-sample-count", "aria-live": "polite", children: (index + 1) + " / " + records.length }),
      hs("div", { className: "segmented", children: [
        h("button", { type: "button", "aria-label": t("Previous sample"), disabled: index === 0,
          onClick: () => setIndex(x => x - 1), children: h(PrevIcon, { size: 16 }) }),
        h("button", { type: "button", "aria-label": t("Next sample"), disabled: index >= records.length - 1,
          onClick: () => setIndex(x => x + 1), children: h(NextIcon, { size: 16 }) }),
      ] }),
    ] }) : null;
    const matchInput = modality => data.inputs.find(input => input.field === modality.name);
    const tiles = sample ? h("div", { className: "sample-grid catalog-preview-grid", children: sample.modalities.map((value, i) =>
      h("article", { className: "real-modality", "data-preview-item": value.name, children:
        value.renderer === "series" ? h(Series, { modality: value })
          : value.renderer && value.url ? h(Curve, { modality: value, input: matchInput(value) })
          : h(MediaPreview, { m: value, displayName: matchInput(value)?.name }),
      }, `${index}:${i}`)) }) : null;
    const unavailable = (preview.kind === "unavailable" ? null : preview.reason[language]) ??
      (zh ? "暂无可公开预览的样本。" : "No public sample preview is available.");
    return h(Section, { id: "preview", title: zh ? "数据预览" : "Data Preview", icon: PreviewIcon, extra: controls,
      children: h("div", { className: "catalog-preview-body", children: tiles
        ? hs(Fragment, { children: [
          preview.kind === "unpaired" ? h("p", { className: "detail-note", children: unavailable }) : null, tiles,
        ] })
        : ["local", "unpaired"].includes(preview.kind) && !result.data ? h(Status, { result })
        : h("p", { className: "detail-note", children: unavailable }),
      }),
    });
  }

  function Structure({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const declared = data.structure.length === 0;
    const fields = declared ? data.inputs.map(input => ({
      field: input.field, type: t(input.kind), description: input.name,
    })) : data.structure;
    return hs(Section, { id: "structure", title: zh ? "数据结构" : "Dataset Structure", icon: StructureIcon, children: [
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

  const iconPaths = {
    book: "M12 7c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V5c-4 0-7 0-9 2v14",
    database: "M20 5c0 1.7-3.6 3-8 3s-8-1.3-8-3 3.6-3 8-3 8 1.3 8 3zm0 0v14c0 1.7-3.6 3-8 3s-8-1.3-8-3V5m16 7c0 1.7-3.6 3-8 3s-8-1.3-8-3",
    code: "M8 6l-6 6 6 6m8-12 6 6-6 6m-2-15-4 18",
    physionet: "M2 12h5l2-5 4 10 2-5h7",
    copy: "M8 8h12v13H8zM4 16V3h12",
    external: "M14 3h7v7m0-7-10 10m7 0v7H4V6h7",
  };
  function ResourceIcon({ type, className }) {
    return h("svg", { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
      strokeWidth: 1.65, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true,
      children: h("path", { d: iconPaths[type] ?? iconPaths.database }),
    });
  }

  function ResourcesHeadingIcon() {
    return h(ResourceIcon, { type:"book", className:"resource-heading-icon" });
  }

  function resourceLinks(data, zh, t) {
    const display = value => {
      try { return decodeURIComponent(value); } catch { return value; }
    };
    const entries = data.resources.map(resource => ({...resource, parsed: new URL(resource.url)}));
    const paths = new Set(entries.map(e => e.parsed.hostname + e.parsed.pathname.replace(/\/$/, "")));
    const gitCount = entries.filter(({kind, parsed}) => ["code", "github"].includes(kind) || parsed.hostname === "github.com").length;
    const seen = new Set();
    return entries.flatMap(({url, label, kind, parsed}) => {
      const host = parsed.hostname.replace(/^www\./, "");
      const path = parsed.pathname.replace(/\/$/, "");
      const leaf = display(path.split("/").at(-1));
      const key = host + path + parsed.search;
      const physioZip = host === "physionet.org" && path.includes("/get-zip/") &&
        paths.has(host + path.replace("/get-zip/", "/"));
      const apiDuplicate = path.startsWith("/api/") && paths.has(parsed.hostname+path.slice(4));
      const repoMetadata = host === "huggingface.co" && [".gitattributes", ".gitignore"].includes(leaf);
      if (seen.has(key) || physioZip || apiDuplicate || repoMetadata) return [];
      seen.add(key);
      if (host === "physionet.org" && !path.startsWith("/files/")) {
        const version = /(?:^|\/)v?(\d+\.\d+\.\d+)(?:\/|$)/.exec(path)?.[1];
        return [{url, icon: "physionet", title: version ? "PhysioNet · v" + version : "PhysioNet"}];
      }
      const isPaper = ["paper","doi","arxiv"].includes(kind) || /paper|论文/i.test(label ?? "") ||
        ["arxiv.org","doi.org","ieeexplore.ieee.org","dl.acm.org"].includes(host);
      if (isPaper) return [{url, icon:"book", title: zh ? "数据集论文" : "Dataset paper"}];
      const isCode = ["code","github"].includes(kind) || host === "github.com";
      if (isCode) {
        const repo = path.split("/")[2];
        const title = gitCount>1 && repo ? "GitHub · " + display(repo) : (zh ? "源代码" : "Source code");
        return [{url, icon:"code", title}];
      }
      const platform = {"huggingface.co":"Hugging Face","zenodo.org":"Zenodo","kaggle.com":"Kaggle",
        "archive.ics.uci.edu":"UCI","drive.google.com":"Google Drive","openneuro.org":"OpenNeuro"}[host];
      const named = label && !/^(recorded source|dataset source|dataset data|related resource|source resource|homepage)$/i.test(label);
      return [{url, icon:"database", title:named ? t(label) : platform ?? host}];
    });
  }

  function Citation({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const links = resourceLinks(data, zh, t);
    const [copy, setCopy] = useState("");
    const copyCitation = async () => {
      try {
        await navigator.clipboard.writeText(data.citation);
        setCopy(zh ? "引用已复制" : "Citation copied");
      } catch {
        setCopy(zh ? "复制失败" : "Could not copy");
      }
    };
    return h(Section, { id: "resources", title: zh ? "引用与资源" : "Citation & Resources", icon: ResourcesHeadingIcon, children:
      data.citation || links.length ? hs("div", { className: "catalog-resource-cards", children: [
        ...links.map(({url,icon,title}, i) => hs("a", { className: "catalog-resource-card", href: url,
          target: "_blank", rel: "noopener noreferrer", children: [
            h(ResourceIcon, { type: icon, className:"resource-icon resource-icon-" + icon }),
            h("span", { className: "resource-title", children: title }),
            h(ResourceIcon, { type:"external", className:"resource-action-icon" }),
          ],
        }, i)),
        data.citation ? hs("button", { className: "catalog-resource-card", type: "button", onClick: copyCitation,
          children: [
            h(ResourceIcon, {type:"copy", className:"resource-icon"}),
            h("span", {className:"resource-title", "aria-live":"polite", children:copy || (zh ? "复制引用" : "Copy citation")}),
          ],
        }) : null,
      ] }) : h("p", {className:"catalog-empty", children:zh ? "未提供。" : "Not provided."}),
    });
  }

  return function DatasetDetail({ d }) {
    const result = useJSON("details/" + d.id + ".json");
    const data = result.data;
    return hs("main", { className: "container detail", "data-dataset-template": "v5", children: [
      h(Header, { data: data ?? d }),
      data ? hs(Fragment, { children: [
        h(Overview, { data }), h(Samples, { data }, data.id),
        h(Structure, { data }), h(Citation, { data }),
      ] }) : h(Status, { result }),
    ] });
  };
}
