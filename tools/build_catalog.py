"""Generate public, route-scoped JSON and HTML from the site's catalogue."""
import argparse
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "catalog-data/v1"
SLUG = re.compile(r"[a-z0-9_-]+")
INTERNAL = re.compile(r"(?:/data[0-9]*/|/workspace/|/home/(?:agent|admin|[^/ ]+(?:/mb100|/AppleBench))/|/Users/)")
DROP_KEYS = {"report_path", "materializations", "internalOnly"}
SUMMARY = "id name full description descriptionZh domain task tasks status count unit metric license".split()
INPUT = "kind name field notes".split()
STRUCTURE = "field type description descriptionZh".split()
PREVIEW_SAMPLE = "id task split label targets displayLabel notes labelNoteZh labelNoteEn".split()
PREVIEW_MODALITY = """name status url extension content reason reasonZh reasonEn
dimensionLabelEn dimensionLabelZh renderer""".split()
# The source files currently served for AstroM3 have different ASAS-SN star IDs
# from all three manifest rows. Expose only the independently identifiable
# photometry files. Never attach the manifest label or imply modal alignment.
UNPAIRED = {
    "astrom3": {
        "zh": "光变文件中的星名与目录样本 ID 不一致。以下仅展示独立光变曲线，不附原标签，也不作为已配对的多模态样本。",
        "en": "The star IDs in the photometry file headers do not match the catalogue sample IDs. These standalone light curves are not labelled or presented as paired multimodal samples.",
    },
}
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


def allowed_url(url):
    if not isinstance(url, str):
        return False
    parsed = urlsplit(url)
    return parsed.scheme in {"https", "http"} and bool(parsed.hostname) and not parsed.username and not parsed.password


def sample_modality(slug, row):
    result = pick(row, PREVIEW_MODALITY)
    url = result.get("url")
    if url and not re.fullmatch(r"/preview-assets/[A-Za-z0-9_./%+@=~-]+", url):
        result["url"] = None
    renderer = RENDERERS.get((slug, row["name"]))
    if renderer and result.get("url"):
        result["renderer"] = renderer
    return result


def detail(row, summary):
    slug = row["id"]
    result = {k: v for k, v in summary.items() if k != "inputs"}
    result["inputs"] = summary["inputs"]
    result["structure"] = [pick(field, STRUCTURE) for field in row["structure"]]
    result["resources"] = [
        pick(resource, ("url", "label", "kind"))
        for resource in row["resources"] if allowed_url(resource.get("url"))
    ]
    for key, label in (("paper", "Dataset paper"), ("homepage", "Homepage"), ("source", "Dataset source")):
        url = row.get(key)
        if allowed_url(url) and all(resource["url"] != url for resource in result["resources"]):
            result["resources"].append({"url": url, "label": label, "kind": key})
    result["citation"] = row.get("citation")
    metrics = row.get("benchmarkReview") or {}
    result["metrics"] = pick(metrics, ("primaryMetricLabelByTask", "supplementaryMetricLabels", "metricNote"))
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
        "counts": audit.get("counts"),
        "scopeUnverified": bool(audit) and audit.get("counts") is None,
    }
    result["preview"] = {
        "kind": "local" if row["samples"] or row.get("previewSource") else "unavailable",
        "reason": {"zh": row.get("previewReasonZh") or row.get("previewReason"),
                   "en": row.get("previewReasonEn") or row.get("previewReason")},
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
            kinds = {item.get("field"): item.get("kind") for item in row.get("inputs") or []}
            modalities = []
            for modality in sample["modalities"]:
                preview = sample_modality(slug, modality)
                if kinds.get(modality.get("name")) == "Time Series" and not preview.get("renderer") \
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


def build(check):
    current = json.loads((ROOT / "catalog.json").read_text())
    rows = clean(current)
    index = []
    files = {}
    for row, parent in detail_rows(rows):
        slug = row["id"]
        if not SLUG.fullmatch(slug) or any(item["id"] == slug for item in index):
            raise ValueError(f"Invalid or duplicate dataset id: {slug}")
        summary = pick(row, SUMMARY) | {"inputs": [pick(x, INPUT) for x in row["inputs"]]}
        if not summary.get("name") or not summary.get("description") or not summary.get("descriptionZh"):
            raise ValueError(f"Missing bilingual catalogue description: {slug}")
        index.append({**summary, **parent, "inputs": [pick(x, ("kind", "name")) for x in summary["inputs"]]})
        files[OUT / "details" / f"{slug}.json"] = encode(detail(row, summary))
        if row["samples"] or row.get("previewSource"):
            if row.get("previewSource"):
                source = pick(row["previewSource"], ("url", "format"))
                if not allowed_url(source.get("url")) or urlsplit(source["url"]).netloc != "datasets-server.huggingface.co":
                    raise ValueError(f"Unapproved upstream preview source for {slug}")
                source["columns"] = [pick(column, ("id", "field")) for column in row["previewSource"]["columns"]]
                samples = {"source": source}
            else:
                samples = list(sample_records(row))
            files[OUT / "samples" / f"{slug}.json"] = encode(samples)
        path = ROOT / "datasets" / slug / "index.html"
        if not path.exists():
            files[path] = (ROOT / "index.html").read_text()
    files[OUT / "index.json"] = encode(index)
    files[ROOT / "catalog.json"] = encode(rows)
    unexpected = set(OUT.rglob("*.json")) - files.keys()
    if check and unexpected:
        raise SystemExit("Unexpected catalogue outputs: " + ", ".join(str(p.relative_to(ROOT)) for p in sorted(unexpected)))
    for path in unexpected:
        path.unlink()
    for path, payload in files.items():
        if path.is_relative_to(OUT) and INTERNAL.search(payload):
            raise ValueError(f"Internal path in {path.relative_to(ROOT)}")
        if check:
            if not path.exists() or path.read_text() != payload:
                raise SystemExit(f"Out of date: {path.relative_to(ROOT)}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(payload)
    print(f"{len(rows)} datasets, {len(index)} dataset details, {sum(p.parent.name == 'samples' for p in files)} sample files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    build(parser.parse_args().check)
