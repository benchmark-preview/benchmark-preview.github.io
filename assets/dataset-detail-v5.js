import { modalityGroups } from "./modalities-v5.mjs?v=19";
import { inputKinds } from "./catalog-view.mjs?v=19";

// The only dataset detail template. Data and preview presentation are selected
// through the public catalogue, never through the current page URL.
const base = new URL("../catalog-data/v1/", import.meta.url);
const requests = new Map();
const modalityNamesZh = new Map(modalityGroups.flatMap(([, , rows]) =>
  rows.map(([name, nameZh]) => [name, nameZh])));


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
  formatCount, MediaPreview,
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
    return hs("section", { className: "detail-section", id, "data-section": id, children: [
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

  const countUnitsZh = {
    "paired tree crowns": "条配对树冠记录", "60 m forest patches": "个 60 米林地样区",
    "activity segments": "个活动片段", "radio sources": "个射电源", "synchronized windows": "个同步时间窗",
    "gas exposures": "次气体暴露记录", "hourly forecasts": "次逐小时预测", "hourly observations": "条每小时观测",
    "ten-minute observations": "条十分钟观测", "ten-second windows": "个十秒时间窗", "drug–target pairs": "个药物与靶点配对",
    "product descriptions": "条商品描述", "articles": "篇文章", "reviews": "条评价", "product listings": "条商品记录",
    "question–answer records": "条问答记录", "book listings": "条图书记录", "job postings": "条招聘信息",
    "wine reviews": "条葡萄酒评论", "campaigns": "个众筹项目", "listings": "条房源记录",
  };

  function Overview({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const local = (en, cn) => zh ? cn : en;
    const inputRows = data.inputs.map((input, index) => [
      local("Input " + (index + 1), "输入" + (index + 1)),
      h("span", { "data-input-field": input.field, children: inputTitle(input, zh, t) }),
    ]);
    const rows = [
      [local("Domain", "领域"), t(data.domain)],
      [local("Task", "任务"), (data.tasks?.length ? data.tasks : [data.task]).filter(Boolean).map(t).join(" / ") || local("Not confirmed", "未确认")],
      [local("Record count", "记录数量"), zh && Number.isFinite(data.count) && countUnitsZh[data.unit]
        ? data.count.toLocaleString("zh-CN") + " " + countUnitsZh[data.unit] : t(formatCount(data, language))],
      ...inputRows,
      [local("Dataset ID", "数据集 ID"), h("code", { children: data.id })],
      [local("Main metric", "主指标"), data.metric ?? t("Not configured")],
      [local("License", "许可证"), h(LicenseReview, { review: data.licenseReview, declared: data.license })],
    ];
    return h("section", { className: "detail-section", "data-section": "overview",
      "aria-label": local("Dataset information", "数据集信息"), children: h(Rows, { items: rows }) });
  }

  function LicenseReview({ review, declared }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    if (!review && declared && declared !== "Verify source terms before redistribution") {
      const name = declared.replace(/^cc-(by(?:-nc)?(?:-nd|-sa)?)-(\d\.\d)$/i,
        (_, kind, version) => "CC " + kind.toUpperCase() + " " + version);
      return h(Link, { className: "detail-link", to: "/licenses/" + licenseSlug(name), children: t(name) });
    }
    const states = {
      confirmed: zh ? "已确认" : "Confirmed",
      restricted: zh ? "受限" : "Restricted",
      unknown: zh ? "未确认" : "Unconfirmed",
    };
    const status = review?.status ?? "unknown";
    const note = zh ? review?.noteZh ?? review?.note : review?.note;
    return hs("div", { className: "catalog-license-review", "data-license-status": status, children: [
      review?.url ? h("a", { className: "detail-link", href: review.url, target: "_blank",
        rel: "noopener noreferrer", children: review.name }) : review?.name,
      h("span", { children: states[status] }),
      note ? h("small", { children: note }) : null,
    ] });
  }

  function inputTitle(input, zh, t, component) {
    const kinds = inputKinds(input);
    const title = kinds.map(kind => zh ? modalityNamesZh.get(kind) ?? kind : kind).join(zh ? "／" : " / ");
    const name = component?.name ?? input.name;
    const localized = zh ? component?.nameZh ?? input.nameZh ?? t(name) : name;
    const folded = value => value.toLowerCase().replace(/[_\s-]+/g, " ").trim();
    const annotation = formattedAnnotation(localized, title, kinds, folded);
    return annotation ? title + (zh ? "（" + annotation + "）" : " (" + annotation + ")") : title;
  }

  function formattedAnnotation(name, title, kinds, folded) {
    if (!name || [title, ...kinds].some(kind => folded(kind) === folded(name))) return "";
    return name.replace(/\s*[(（]dataset-specific acquisition[)）]/i, "").replaceAll("_", " ");
  }

  function Curve({ modality, title }) {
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
    if (failed) return h(MediaPreview, { m: modality, displayName: title, exactTitle: true });
    if (!points) return hs(Fragment, { children: [h("h3", { children: title }), h(Status, { result: {} })] });
    const x0 = points[0][0], x1 = points.at(-1)[0];
    const lo = Math.min(...points.map(pair => pair[1])), hi = Math.max(...points.map(pair => pair[1]));
    const place = ([x, y]) => [44 + 306 * (x - x0) / (x1 - x0 || 1), 18 + 139 * (paired ? hi - y : y - lo) / (hi - lo || 1)];
    const plotted = points.map(place);
    const axis = paired ? (zh ? "波长" : "Wavelength") : (zh ? "观测时间（HJD）" : "Time (HJD)");
    const range = (n) => n.toLocaleString(undefined, { maximumFractionDigits: 1 });
    return hs(Fragment, { children: [
      h("h3", { children: title }),
      modality.previewTitle ? h("small", { children: modality.previewTitle }) : null,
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


  function Series({ modality, title }) {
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
        const parseValue = cell => {
          const value = cell.trim();
          const number = Number(value);
          return value && Number.isFinite(number) ? number : null;
        };
        const rows = lines.slice(1).map(line => line.split(",").map(parseValue));
        const numeric = header.map((_, i) =>
          rows.filter(row => Number.isFinite(row[i])).length >= Math.max(2, rows.length * 0.5));
        const cols = header.map((_, i) => i).filter(i => numeric[i]).slice(0, 6);
        if (!cols.length) throw new Error("no numeric columns");
        const points = rows.map((row, x) => ({ x, values: cols.map(i => row[i] ?? null) }))
          .filter(point => point.values.some(Number.isFinite));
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
    if (error) return h(MediaPreview, { m: modality, displayName: title, exactTitle: true });
    if (!series) return hs(Fragment, { children: [h("h3", { children: title }), h(Status, { result: {} })] });
    const maxPoints = 300;
    const points = series.points.length > maxPoints
      ? series.points.filter((_, i) => i % Math.ceil(series.points.length / maxPoints) === 0)
      : series.points;
    const n = points.length;
    const timeStep = modality.sampleStepSeconds;
    const timed = Number.isFinite(timeStep) && timeStep > 0;
    const formatTime = point => Number((point.x * timeStep).toFixed(3));
    const values = points.flatMap(point => point.values).filter(Number.isFinite);
    if (!values.length) return h(MediaPreview, { m: modality, displayName: title, exactTitle: true });
    const lo = Math.min(...values), hi = Math.max(...values);
    const scale = Math.max(Math.abs(lo), Math.abs(hi)) || 1;
    const upper = hi / scale, span = upper - lo / scale;
    const x = i => 44 + 306 * (n <= 1 ? 0 : i / (n - 1));
    const y = value => 18 + 139 * (span ? (upper - value / scale) / span : 0.5);
    const colors = ["#357edd", "#d64545", "#2f9e44", "#9c36b5", "#e67700", "#0b7285"];
    return hs(Fragment, { children: [
      h("h3", { children: title }),
      hs("svg", { viewBox: "0 0 365 197", className: "catalog-curve", role: "img",
        "aria-label": zh ? "序列信号预览" : "Sequential signal preview", children: [
          h("path", { d: "M44 18V157H350", fill: "none", stroke: "currentColor", opacity: .45 }),
          ...series.labels.map((label, c) => {
            const coords = points.flatMap((point, i) => Number.isFinite(point.values[c]) ? [[x(i), y(point.values[c])]] : []);
            if (coords.length < 2) return null;
            return h("polyline", { points: coords.map(([cx, cy]) => cx.toFixed(1) + "," + cy.toFixed(1)).join(" "),
              fill: "none", stroke: colors[c % colors.length], strokeWidth: 1.25 });
          }),
          h("text", { x: 40, y: 13, textAnchor: "end", children: Number(hi).toPrecision(4) }),
          h("text", { x: 40, y: 156, textAnchor: "end", children: Number(lo).toPrecision(4) }),
          h("text", { x: 44, y: 173, children: "0" }),
          h("text", { x: 351, y: 173, textAnchor: "end", children: timed ? formatTime(points[n - 1]) : String(n - 1) }),
          h("text", { x: 196, y: 192, textAnchor: "middle", children: timed ? (zh ? "相对时间（秒）" : "Elapsed time (s)") : (zh ? "样本点" : "sample") }),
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
    const tiles = sample ? h("div", { className: "sample-grid catalog-preview-grid", children: sample.modalities.map((value, i) => {
      const component = data.previewInputs?.find(input => input.field === value.name && input.inputField);
      const field = component?.inputField ?? value.name;
      const input = data.inputs.find(item => item.field === field);
      const title = input ? inputTitle(input, zh, t, component) : t(value.name);
      const previewContent = value.renderer === "series" ? h(Series, { modality: value, title })
        : ["light-curve", "paired-array"].includes(value.renderer) && value.url ? h(Curve, { modality: value, title })
        : h(MediaPreview, { m: value, displayName: title, exactTitle: true });
      return h("article", { className: "real-modality", "data-preview-item": value.name,
        "data-input-field": field, children: previewContent }, `${index}:${i}`);
    }) }) : null;
    const sampleNote = zh ? sample?.labelNoteZh : sample?.labelNoteEn;
    const unavailable = preview.reason?.[language] ??
      (zh ? "暂无公开样本预览。" : "Public sample preview unavailable.");
    const structureLink = h("a", { href: "#structure", className: "detail-link",
      children: zh ? "查看数据结构" : "View dataset structure" });
    return h(Section, { id: "preview", title: zh ? "数据预览" : "Data Preview", icon: PreviewIcon, extra: controls,
      children: h("div", { className: "catalog-preview-body", children: tiles
        ? hs(Fragment, { children: [
          preview.kind === "unpaired" ? h("p", { className: "detail-note", children: unavailable }) : null,
          sampleNote ? h("p", { className: "detail-note", children: sampleNote }) : null,
          tiles,
        ] })
        : ["local", "unpaired"].includes(preview.kind) && !result.data ? h(Status, { result })
        : hs("p", { className: "detail-note", children: [unavailable, " ", structureLink] }),
      }),
    });
  }

  function TaskDetails({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const local = (en, cn) => zh ? cn : en;
    const tasks = data.taskDetails ?? [];
    if (!tasks.length) return null;
    const types = {
      classification: local("Classification", "分类"),
      binary_classification: local("Binary classification", "二分类"),
      multiclass_classification: local("Multiclass classification", "多类别单标签分类"),
      multilabel_classification: local("Multilabel classification", "多标签分类"),
      regression: local("Regression", "回归"),
      multioutput_regression: local("Multi-output regression", "多输出回归"),
      sequence_classification: local("Sequence classification", "序列分类"),
    };
    const columns = [
      local("Task type", "任务类型"), local("Description", "简介"), local("Inputs", "输入"),
      local("Target", "目标"), local("Main metric", "主指标"),
    ];
    return h(Section, { id: "tasks", title: local("Benchmark Tasks", "评测任务"), icon: StructureIcon,
      children: h("div", { className: "table-scroll", children: hs("table", { className: "detail-table catalog-task-table", children: [
        h("thead", { children: h("tr", { children: columns.map(column => h("th", { scope: "col", children: column }, column)) }) }),
        h("tbody", { children: tasks.map(task => {
          const target = task.target ?? "—";
          const type = types[task.type] ?? t(task.type);
          const fallback = task.type.endsWith("regression")
            ? local("Predicts a numeric value for the target.", "预测目标字段的数值。")
            : task.type === "multilabel_classification"
              ? local("Assigns one or more labels to each example.", "为每条样本预测一个或多个标签。")
              : local("Predicts a class label for each example.", "为每条样本预测一个类别标签。");
          const description = (zh ? task.descriptionZh : task.description) ?? fallback;
          const protocols = task.protocols ?? [];
          return hs("tr", { "data-task-id": task.id, children: [
            h("th", { scope: "row", children: type }),
            hs("td", { children: [description, protocols.length ? hs("details", { className: "catalog-task-protocols", children: [
              h("summary", { children: local("Protocols", "评测协议") }),
              h("ul", { children: protocols.map(protocol => {
                const description = zh ? protocol.descriptionZh ?? protocol.description : protocol.description;
                const scope = zh ? protocol.evaluationScopeZh ?? protocol.evaluationScope : protocol.evaluationScope;
                return hs("li", { children: [
                  h("code", { children: protocol.id }),
                  protocol.id === task.defaultProtocol ? local(" (default)", "（默认）") : null,
                  description ? h("p", { children: description }) : null,
                  scope ? h("p", { children: scope }) : null,
                ] }, protocol.id);
              }) }),
            ] }) : null] }),
            h("td", { children: h("ul", { className: "catalog-task-inputs",
              children: task.inputFields.map(field => h("li", { children: h("code", { children: field }) }, field)) }) }),
            h("td", { children: h("code", { children: target }) }),
            h("td", { "data-task-metric": task.metric ?? "", children:
              data.metrics?.primaryMetricLabelByTask?.[task.id] ?? local("Not configured", "未配置") }),
          ] }, task.id);
        }) }),
      ] }) }),
    });
  }

  function AuditDetails({ data }) {
    const { language } = useLanguage();
    const zh = language === "zh";
    const local = (en, cn) => zh ? cn : en;
    const audit = data.evaluation ?? data.auditDetails;
    if (!audit) return null;
    const counts = audit.counts ?? data.splitCounts;
    const roles = [
      ["train", local("Train", "训练集")],
      ["val", local("Validation", "验证集")],
      ["test", local("Test", "测试集")],
    ];
    const split = zh ? audit.summaryZh ?? audit.splitZh : audit.summaryEn ?? audit.splitEn;
    const limits = zh ? audit.notesZh ?? audit.limitsZh : audit.notesEn ?? audit.limitsEn;
    if (!counts && !split && !limits) return null;
    return hs("div", { className: "catalog-task-details", "data-audit-details": true, children: [
      h("h3", { children: local("Evaluation data", "评测数据") }),
      counts ? h("dl", { children: roles.map(([key, label]) => hs(Fragment, { children: [
        h("dt", { children: label }),
        h("dd", { children: counts[key] == null ? "—" : counts[key].toLocaleString(zh ? "zh-CN" : "en-US") }),
      ] }, key)) }) : null,
      split ? h("p", { children: split }) : null,
      limits ? h("p", { children: limits }) : null,
    ] });
  }

  function Structure({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const declared = !data.structure?.length;
    const fields = declared ? data.inputs.map(input => ({
      field: input.field, type: input.inputStructure ?? input.input_structure ?? inputKinds(input).map(t).join(" / "), description: input.name,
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
      h(AuditDetails, { data }),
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
    const candidates = entries.flatMap(({url, label, kind, parsed}) => {
      const host = parsed.hostname.replace(/^www\./, "");
      const path = parsed.pathname.replace(/\/$/, "");
      const leaf = display(path.split("/").at(-1));
      const search = new URLSearchParams(parsed.search);
      for (const name of [...search.keys()]) if (/^(utm_|fbclid$|gclid$)/i.test(name)) search.delete(name);
      search.sort();
      const canonicalPath = host === "arxiv.org" ? path.replace(/^\/pdf\//, "/abs/").replace(/(?:v\d+)?(?:\.pdf)?$/, "")
        : host === "doi.org" ? path.toLowerCase() : path;
      const zenodoRecord = /^(?:zenodo\.org\/records?\/|(?:dx\.)?doi\.org\/10\.5281\/zenodo\.)(\d+)$/i.exec(host + path);
      const key = zenodoRecord ? "zenodo:" + zenodoRecord[1] :
        host.replace(/^dx\.doi\.org$/, "doi.org") + canonicalPath + (search.size ? "?" + search.toString() : "");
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
      const isData = ["data", "dataset", "project", "homepage"].includes(kind) ||
        /author release|dataset page|training release|blind benchmark/i.test(label ?? "") ||
        zenodoRecord || /^\/10\.(24432|34970|14459)\//.test(path);
      const isPaper = /paper|论文/i.test(label ?? "") || ["paper", "arxiv"].includes(kind) ||
        (!isData && (kind === "doi" ||
          ["arxiv.org","doi.org","dx.doi.org","ieeexplore.ieee.org","dl.acm.org","aclanthology.org","pubmed.ncbi.nlm.nih.gov"].includes(host)));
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
    const counts = new Map();
    return candidates.filter(({icon}) => {
      const kind = icon === "physionet" ? "database" : icon;
      const count = counts.get(kind) ?? 0;
      counts.set(kind, count + 1);
      return count < 2;
    }).slice(0, 5);
  }

  function Citation({ data }) {
    const { language, t } = useLanguage();
    const zh = language === "zh";
    const links = resourceLinks(data, zh, t);
    const [copy, setCopy] = useState("");
    const copyLabels = {
      copied: zh ? "引用已复制" : "Citation copied",
      failed: zh ? "复制失败" : "Could not copy",
    };
    const copyCitation = async () => {
      try {
        await navigator.clipboard.writeText(data.bibtex);
        setCopy("copied");
      } catch {
        setCopy("failed");
      }
    };
    return h(Section, { id: "resources", title: zh ? "引用与资源" : "Citation & Resources", icon: ResourcesHeadingIcon, children:
      links.length || data.bibtex ? hs(Fragment, { children: [
        links.length ? h("div", { className: "catalog-resource-cards", children:
          links.map(({url,icon,title}) => hs("a", { className: "catalog-resource-card", href: url,
            "data-resource-kind": icon === "physionet" ? "database" : icon,
            target: "_blank", rel: "noopener noreferrer", children: [
              h(ResourceIcon, { type: icon, className:"resource-icon resource-icon-" + icon }),
              h("span", { className: "resource-title", children: title }),
              h(ResourceIcon, { type:"external", className:"resource-action-icon" }),
            ],
          }, url)),
        }) : null,
        data.bibtex ? hs("div", { className: "catalog-bibtex", children: [
          hs("div", { className: "catalog-bibtex-toolbar", children: [
            h("strong", { children: "BibTeX" }),
            hs("button", { className: "catalog-resource-card", type: "button", onClick: copyCitation,
              children: [
                h(ResourceIcon, { type: "copy", className: "resource-icon" }),
                h("span", { "aria-live": "polite", children: copyLabels[copy] ?? (zh ? "复制引用" : "Copy citation") }),
              ],
            }),
          ] }),
          h("pre", { children: h("code", { children: data.bibtex }) }),
        ] }) : null,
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
        h(Structure, { data }), h(TaskDetails, { data }), h(Citation, { data }, data.id),
      ] }) : h(Status, { result }),
    ] });
  };
}
