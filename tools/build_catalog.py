"""Generate public, route-scoped JSON and HTML from the site's catalogue."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from catalog_source import METRIC_LABELS, label, load_publications, public_url, resolve_config_root

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "catalog-data/v1"
SLUG = re.compile(r"[a-z0-9_-]+")
INTERNAL = re.compile(r"(?:/data[0-9]*/|/workspace/|/home/(?:agent|admin|[^/ ]+(?:/mb100|/AppleBench))/|/Users/)")
DROP_KEYS = {"report_path", "materializations", "internalOnly"}
SUMMARY = ("id name full description descriptionZh domain task tasks taskDetails defaultTask defaultProtocol "
           "status count countDisplay unit metric license version sourceCount splitCounts").split()
INPUT = ("kind name nameZh field notes source_modality sourceModalities input_structure inputStructure "
         "representation preExtracted").split()
STRUCTURE = "field type description descriptionZh shape".split()
PREVIEW_SAMPLE = "id task split label targets displayLabel notes labelNoteZh labelNoteEn".split()
PREVIEW_MODALITY = """name status url extension content reason reasonZh reasonEn
dimensionLabelEn dimensionLabelZh renderer sampleStepSeconds""".split()
# The source files currently served for AstroM3 have different ASAS-SN star IDs
# from all three manifest rows. Expose only the independently identifiable
# photometry files. Never attach the manifest label or imply modal alignment.
UNPAIRED = {
    "astrom3": {
        "zh": "光变文件中的星名与目录样本 ID 不一致。以下仅展示独立光变曲线，不附原标签，也不作为已配对的多模态样本。",
        "en": "The star IDs in the photometry file headers do not match the catalogue sample IDs. These standalone light curves are not labelled or presented as paired multimodal samples.",
    },
}
SERIES_STRUCTURES = frozenset({
    "sensor_time_series", "earth_climate_time_series", "multi_rate_sensor_time_series",
    "electroencephalography", "magnetoencephalography",
    "functional_near_infrared_spectroscopy",
})
RENDERERS = {("astrom3", "photometry"): "light-curve", ("astrom3", "spectrum"): "paired-array"}


def clean(value):
    if isinstance(value, dict):
        return {k: clean(v) for k, v in value.items() if k not in DROP_KEYS and not INTERNAL.search(k)}
    if isinstance(value, list):
        return [clean(x) for x in value]
    if isinstance(value, str) and INTERNAL.search(value):
        return None
    return value


def pick(row, keys):
    return {k: row[k] for k in keys if k in row}


def sample_modality(slug, row):
    result = pick(row, PREVIEW_MODALITY)
    url = result.get("url")
    if url and not re.fullmatch(r"/preview-assets/[A-Za-z0-9_./%+@=~-]+", url):
        result["url"] = None
    renderer = RENDERERS.get((slug, row["name"]))
    if renderer and result.get("url"):
        result["renderer"] = renderer
    return result


def citation_bibtex(citation, slug):
    if not isinstance(citation, str) or not citation.strip():
        return None
    citation = citation.strip()
    if re.match(r"@[a-z]+\s*[{(]", citation, re.I):
        return citation
    try:
        fields = json.loads(citation)
    except ValueError:
        return None
    if not isinstance(fields, dict):
        return None
    if supplied := fields.get("bibtex"):
        return supplied if isinstance(supplied, str) and re.match(r"@[a-z]+\s*[{(]", supplied, re.I) else None
    authors = fields.get("authors")
    if not isinstance(authors, list) or not authors or not fields.get("title"):
        return None
    venue = fields.get("venue")
    kind = "article" if venue and not fields.get("arxiv") and slug != "mhealth" else "misc"
    entries = {
        "title": fields["title"],
        "author": " and ".join(authors),
        "year": fields.get("year"),
        "journal" if kind == "article" else "howpublished": venue,
        "doi": fields.get("doi"),
        "url": fields.get("url") if public_url(fields.get("url")) else None,
    }
    escaped = str.maketrans({"&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}"})
    lines = [
        f"  {key} = {{{str(value) if key in {'url', 'doi'} else str(value).translate(escaped)}}},"
        for key, value in entries.items() if value
    ]
    return "\n".join([f"@{kind}{{{slug},", *lines, "}"])


def detail(row, summary):
    slug = row["id"]
    result = {k: v for k, v in summary.items() if k != "inputs"}
    result["inputs"] = summary["inputs"]
    result["structure"] = [pick(field, STRUCTURE) for field in row["structure"]]
    if row.get("previewInputs"):
        result["previewInputs"] = row["previewInputs"]
    result["resources"] = [
        pick(resource, ("url", "label", "kind"))
        for resource in row["resources"] if public_url(resource.get("url"))
    ]
    for key, resource_label in (("paper", "Dataset paper"), ("homepage", "Homepage"), ("source", "Dataset source")):
        url = row.get(key)
        if public_url(url) and all(resource["url"] != url for resource in result["resources"]):
            result["resources"].append({"url": url, "label": resource_label, "kind": key})
    result["bibtex"] = citation_bibtex(row.get("citation"), slug)
    if row.get("licenseReview"):
        result["licenseReview"] = row["licenseReview"]
    result["metrics"] = {
        "primaryMetricLabelByTask": {
            task["id"]: label(task["metric"], METRIC_LABELS)
            for task in row["taskDetails"] if task["metric"]
        },
        "supplementaryMetricLabels": list(dict.fromkeys(
            label(metric, METRIC_LABELS)
            for task in row["taskDetails"] for metric in task["secondaryMetrics"]
        )),
    }
    audit = row.get("auditDetails") or {}
    result["evaluation"] = {
        "task": row.get("defaultTask"),
        "protocol": row.get("defaultProtocol"),
        "split": row.get("split") if row.get("split") and any(c.isdigit() for c in row["split"]) else None,
        "summaryZh": audit.get("splitZh") or row.get("protocolSummaryZh"),
        "summaryEn": audit.get("splitEn") or row.get("protocolSummaryEn"),
        "notesZh": audit.get("limitsZh"),
        "notesEn": audit.get("limitsEn"),
        "classLabels": audit.get("classLabels") or [],
        "downloadSize": (row.get("originalScale") or {}).get("disk_space"),
        "counts": row.get("splitCounts") or audit.get("counts"),
        "scopeUnverified": bool(audit) and audit.get("counts") is None,
    }
    result["preview"] = {
        "kind": "local" if row["samples"] or row.get("previewSource") else "unavailable",
        "reason": {"zh": row.get("previewReasonZh") or row.get("previewReason") or "暂无公开样本预览。",
                   "en": row.get("previewReasonEn") or row.get("previewReason") or "Public sample preview unavailable."},
    }
    if slug in UNPAIRED:
        result["preview"] = {"kind": "unpaired", "reason": UNPAIRED[slug]}
    return result


def sample_records(row):
    slug = row["id"]
    for sample in row["samples"]:
        if slug in UNPAIRED:
            # Keep every declared modality visible, but the section still carries the
            # unpaired warning: the source star IDs do not match the catalogue rows.
            modalities = []
            for modality in sample["modalities"]:
                preview = sample_modality(slug, modality)
                if not (preview.get("content") or preview.get("url")):
                    continue
                if modality["name"] == "photometry":
                    source = ROOT / (preview.get("url") or "").lstrip("/")
                    if source.is_file():
                        with source.open() as handle:
                            star = handle.readline().strip()
                        if re.fullmatch(r"ASASSN-V\s+J[0-9.+-]+", star):
                            preview = preview | {"previewTitle": star}
                modalities.append(preview)
            if modalities:
                yield {"modalities": modalities}
        else:

            structures = {item["field"]: item["inputStructure"] for item in row["inputs"]}
            modalities = []
            for modality in sample["modalities"]:
                preview = sample_modality(slug, modality)
                if structures.get(modality.get("name")) in SERIES_STRUCTURES and not preview.get("renderer") \
                        and (preview.get("content") or preview.get("url")):
                    preview["renderer"] = "series"
                modalities.append(preview)
            yield pick(sample, PREVIEW_SAMPLE) | {"modalities": modalities}


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"


def detail_rows(rows):
    """Emit independently addressable releases and their parent identity."""
    parents = {row["id"] for row in rows}
    if len(parents) != len(rows):
        raise ValueError("Duplicate catalogue identity")
    for row in rows:
        if "subsets" not in row:
            yield row, {}
            continue
        if not SLUG.fullmatch(row["id"]) or not row.get("name") or len(row["subsets"]) < 2:
            raise ValueError(f"Invalid grouped dataset: {row['id']}")
        for child in row["subsets"]:
            if child["id"] in parents or "subsets" in child:
                raise ValueError(f"Invalid subset: {child['id']}")
            yield child, {"seriesId": row["id"], "series": row["name"]}


def build(check, config_root):
    rows = clean(load_publications(ROOT, resolve_config_root(config_root)))
    shell = (ROOT / "index.html").read_text(encoding="utf-8")
    index = []
    files = {}
    for row, parent in detail_rows(rows):
        slug = row["id"]
        if not SLUG.fullmatch(slug) or any(item["id"] == slug for item in index):
            raise ValueError(f"Invalid or duplicate dataset id: {slug}")
        summary = pick(row, SUMMARY) | {"inputs": [pick(x, INPUT) for x in row["inputs"]]}
        if not summary.get("name") or not summary.get("description") or not summary.get("descriptionZh"):
            raise ValueError(f"Missing bilingual catalogue description: {slug}")
        page = detail(row, summary)
        index.append({**summary, **parent, "preview": page["preview"]})
        files[OUT / "details" / f"{slug}.json"] = encode(page)
        if row["samples"] or row.get("previewSource"):
            if row.get("previewSource"):
                source = pick(row["previewSource"], ("url", "format"))
                if not public_url(source.get("url")) or urlsplit(source["url"]).netloc != "datasets-server.huggingface.co":
                    raise ValueError(f"Unapproved upstream preview source for {slug}")
                source["columns"] = [pick(column, ("id", "field", "inputField")) for column in row["previewSource"]["columns"]]
                samples = {"source": source}
            else:
                samples = list(sample_records(row))
            files[OUT / "samples" / f"{slug}.json"] = encode(samples)
        files[ROOT / "datasets" / slug / "index.html"] = shell
    files[OUT / "index.json"] = encode(index)
    files[ROOT / "catalog.json"] = encode(rows)
    generated = set(OUT.rglob("*.json")) | set((ROOT / "datasets").glob("*/index.html"))
    unexpected = generated - files.keys()
    if check and unexpected:
        raise SystemExit("Unexpected catalogue outputs: " + ", ".join(str(p.relative_to(ROOT)) for p in sorted(unexpected)))
    for path, payload in files.items():
        if path.suffix == ".json" and INTERNAL.search(payload):
            raise ValueError(f"Internal path in {path.relative_to(ROOT)}")
    for path in unexpected:
        if path.suffix == ".html" and path.read_text(encoding="utf-8") != shell:
            raise ValueError(f"Refusing to remove a custom dataset page: {path.relative_to(ROOT)}")
    if not check:
        for path in sorted(unexpected):
            path.unlink()
            if path.suffix == ".html" and not any(path.parent.iterdir()):
                path.parent.rmdir()
    for path, payload in files.items():
        if check:
            if not path.exists() or path.read_text(encoding="utf-8") != payload:
                raise SystemExit(f"Out of date: {path.relative_to(ROOT)}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(payload, encoding="utf-8")
    task_count = sum(len(row["taskDetails"]) for row in index)
    print(f"{len(rows)} dataset groups, {len(index)} dataset details, {task_count} tasks, "
          f"{sum(p.parent.name == 'samples' for p in files)} sample files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--config-root", type=Path, default=ROOT.parent / "AppleBench",
                        help="AppleBench checkout or its multibench100/datasets directory")
    options = parser.parse_args()
    build(options.check, options.config_root)
