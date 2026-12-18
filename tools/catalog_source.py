"""Build catalogue rows from the published AppleBench recipe selection."""
from collections import Counter
import csv
import ipaddress
import json
from pathlib import Path
import re
from urllib.parse import urlsplit


SLUG = re.compile(r"[a-z0-9_-]+")
TASK_TYPES = {
    "binary_classification": "Classification",
    "classification": "Classification",
    "multiclass_classification": "Classification",
    "multilabel_classification": "Multilabel Classification",
    "multioutput_regression": "Regression",
    "sequence_classification": "Classification",
}
METRIC_LABELS = {
    "accuracy": "Accuracy",
    "auprc": "AUPRC",
    "auroc": "AUROC",
    "f1": "F1",
    "f1_score": "F1",
    "weighted_f1": "Weighted F1",
    "balanced_accuracy": "Balanced Accuracy",
    "macro_f1": "Macro-F1",
    "micro_f1": "Micro-F1",
    "rmse": "RMSE",
    "mae": "MAE",
    "mse": "MSE",
    "r2": "R²",
    "mrr": "MRR",
}
EDITORIAL_FIELDS = (
    "name", "full", "description", "descriptionZh", "domain", "count", "countDisplay",
    "unit", "split", "splitCounts", "sourceCount", "status", "auditDetails", "originalScale",
    "source", "homepage", "paper", "citation", "notes",
)
PREVIEW_FIELDS = ("samples", "previewSource", "previewReason", "previewReasonEn", "previewReasonZh", "previewInputs")


def resolve_config_root(path):
    """Accept either an AppleBench checkout or its dataset configuration directory."""
    path = Path(path).resolve()
    nested = path / "multibench100" / "datasets"
    return nested if nested.is_dir() else path


def public_url(url):
    if not isinstance(url, str):
        return False
    try:
        parsed = urlsplit(url)
        host = parsed.hostname
    except ValueError:
        return False
    if parsed.scheme not in {"https", "http"} or not host or parsed.username or parsed.password:
        return False
    try:
        return ipaddress.ip_address(host).is_global
    except ValueError:
        return "." in host and not host.lower().endswith((".local", ".internal", ".localhost"))


def indexed_metadata(path):
    source = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(source, list):
        raise ValueError(f"{path.name}: expected a JSON array")
    result = {}
    for entry in source:
        slug = entry.get("id")
        if not isinstance(slug, str) or not SLUG.fullmatch(slug) or slug in result:
            raise ValueError(f"{path.name}: invalid or duplicate id {slug!r}")
        result[slug] = entry
    return result


def label(value, dictionary):
    if not isinstance(value, str) or not value:
        return None
    return dictionary.get(value, value.replace("_", " ").title())


def protocol_details(config, task):
    found = []
    for name, declaration in config.get("protocols", {}).items():
        job = (declaration.get("parameters") or {}).get("job") or {}
        owner = declaration.get("task") or job.get("task")
        if owner is not None and owner != task:
            continue
        found.append({
            "id": name,
            "description": declaration.get("description") or job.get("evidence_basis"),
            "evaluationScope": job.get("evaluation_scope"),
            "source": declaration.get("source"),
            "modelSelection": declaration.get("model_selection"),
            "allocation": job.get("protocol"),
        })
    return found


def task_records(config, slug, prefix, descriptions, target_fields):
    records = []
    tasks = config.get("tasks")
    if not isinstance(tasks, dict) or not tasks:
        raise ValueError(f"{slug}: the recipe declares no tasks")
    for task, spec in tasks.items():
        fields = spec.get("input_modalities")
        if (not isinstance(fields, list) or not fields or len(set(fields)) != len(fields)
                or set(fields) - set(config.get("modalities", {}))):
            raise ValueError(f"{slug}/{task}: invalid declared input modalities")
        protocols = protocol_details(config, task)
        available = {protocol["id"] for protocol in protocols}
        requested = spec.get("default_protocol") or config.get("default_protocol")
        default = requested if requested in available else (protocols[0]["id"] if len(protocols) == 1 else None)
        metric = spec.get("primary_metric")
        metric_source = "primary_metric" if metric else None
        if not metric and task == config.get("default_task"):
            metric = (config.get("training") or {}).get("selection_metric")
            metric_source = "training.selection_metric" if metric else None
        description = descriptions.get(f"{slug}/{task}") or descriptions.get(task)
        if description is None:
            raise ValueError(f"{slug}/{task}: missing bilingual task description")
        records.append({
            "id": f"{prefix}:{task}" if prefix else task,
            "sourceTaskId": task,
            "type": spec["type"],
            "name": spec.get("name") or label(task, {}),
            "description": description["description"],
            "descriptionZh": description["descriptionZh"],
            "inputFields": fields,
            "target": spec.get("target_field") or spec.get("target") or target_fields.get(task),
            "metric": metric,
            "metricSource": metric_source,
            "secondaryMetrics": spec.get("secondary_metrics", []),
            "protocols": protocols,
            "defaultProtocol": default,
            "optionalInputs": spec.get("optional_missing_modalities", []),
        })
    return records


def input_records(config, tasks, editorial, input_names_zh):
    rows = []
    for field in dict.fromkeys(field for task in tasks for field in task["inputFields"]):
        spec = config["modalities"][field]
        source = spec.get("source_modality")
        constituents = spec.get("source_modalities") or ([source] if source else [])
        structure = spec.get("input_structure")
        if not constituents or not structure:
            raise ValueError(f"{config['storage_id']}/{field}: missing source modality or input structure")
        name = (editorial.get("inputDisplayNames", {}).get(field) or spec.get("name")
                or editorial.get("inputNames", {}).get(field) or spec.get("description") or field)
        name_zh = editorial.get("inputNamesZh", {}).get(field) or input_names_zh.get(name.casefold())
        if sensor := re.fullmatch(r"sensor_(\d+)", name):
            name_zh = f"{sensor[1]} 号传感器"
        rows.append({
            "field": field,
            "kind": source or constituents[0],
            "name": name,
            **({"nameZh": name_zh} if name_zh else {}),
            "source_modality": source,
            "sourceModalities": constituents,
            "input_structure": structure,
            "inputStructure": structure,
            "representation": spec.get("type"),
            "preExtracted": bool(spec.get("pre_extracted")),
            "notes": spec.get("notes"),
        })
    return rows


def public_resources(config, editorial):
    rows = []
    seen = set()
    for source in config.get("sources", []) or []:
        if isinstance(source, str):
            source = {"url": source}
        url = source.get("url")
        if public_url(url) and url not in seen:
            seen.add(url)
            rows.append({"url": url, "label": source.get("role") or "Dataset source", "kind": "source"})
    for resource in editorial.get("resources", []):
        url = resource.get("url")
        if public_url(url) and url not in seen:
            seen.add(url)
            rows.append({key: resource[key] for key in ("url", "label", "kind") if key in resource})
    return rows


def data_structure(tasks, inputs, editorial):
    details = {field["field"]: field for field in editorial.get("structure", [])}
    rows = [{
        "field": "sample_id", "type": "string",
        "description": "Stable sample identifier.",
        "descriptionZh": "稳定的样本标识。",
    }]
    for item in inputs:
        key = "modalities." + item["field"]
        supplied = details.get(key, {})
        rows.append({
            "field": key,
            "type": supplied.get("type") or item["representation"] or item["inputStructure"],
            "description": supplied.get("description") or item["name"],
            "descriptionZh": supplied.get("descriptionZh") or item["name"],
            **({"shape": supplied["shape"]} if "shape" in supplied else {}),
        })
    for target in dict.fromkeys(task["target"] for task in tasks if task["target"]):
        rows.append({
            "field": target,
            "type": "target",
            "description": "Target declared by the task configuration.",
            "descriptionZh": "任务配方声明的目标字段。",
        })
    return rows


def selected_preview(media, inputs, aliases, input_names_zh):
    active = {item["field"]: item for item in inputs}
    old_inputs = {item["field"]: item for item in media.get("previewInputs", [])}
    old_names = {}
    for item in old_inputs.values():
        old_names.setdefault(item["name"].casefold(), set()).add(item["field"])
    result = {key: media[key] for key in PREVIEW_FIELDS if key in media}
    rows, provided = [], {}
    for sample in result.get("samples", []):
        available = []
        for modality in sample.get("modalities", []):
            if not (modality.get("url") or modality.get("content")):
                continue
            published_name = modality["name"]
            previous = old_names.get(published_name.casefold(), set())
            published_field = next(iter(previous)) if len(previous) == 1 else None
            field = modality.get("field") or aliases.get(published_name)
            if not field:
                field = published_name if published_name in active else published_field
            if field in active:
                label = old_inputs.get(field) or old_inputs.get(published_field) or active[field]
                provided[field] = {**label, "field": field}
                available.append({**modality, "name": field})
        if available:
            sample_fields = [item["name"] for item in available]
            if len(set(sample_fields)) != len(sample_fields):
                raise ValueError(f"Ambiguous preview fields for {sample.get('id')}")
            rows.append({**sample, "modalities": available})
    result["samples"] = rows
    if source := result.get("previewSource"):
        columns = [
            column for column in source.get("columns", [])
            if column.get("inputField", column.get("field")) in active
        ]
        if columns:
            result["previewSource"] = {**source, "columns": columns}
            for column in columns:
                owner = column.get("inputField", column["field"])
                component = column["id"]
                label = old_inputs.get(component) or active[owner]
                name_zh = input_names_zh.get(label["name"].casefold())
                provided[component] = {**label, "field": component, "inputField": owner}
                if name_zh:
                    provided[component]["nameZh"] = name_zh
        else:
            del result["previewSource"]
    if provided:
        result["previewInputs"] = list(provided.values())
    else:
        result.pop("previewInputs", None)
    return result


def release_row(published, metadata, media, config_root, aliases, descriptions, input_names_zh, prefix=None):
    slug = published["id"]
    recipe = published.get("recipe", slug)
    if not SLUG.fullmatch(recipe):
        raise ValueError(f"Invalid AppleBench recipe id {recipe!r}")
    path = config_root / recipe / "config.json"
    config = json.loads(path.read_text(encoding="utf-8"))
    if config.get("storage_id") != recipe:
        raise ValueError(f"{slug}: recipe storage identity differs from {recipe!r}")
    tasks = task_records(config, slug, prefix, descriptions, metadata.get("taskTargets", {}))
    source_default = config.get("default_task") or tasks[0]["sourceTaskId"]
    default = next((task for task in tasks if task["sourceTaskId"] == source_default), None)
    if default is None:
        raise ValueError(f"{slug}: unknown default task {source_default!r}")
    task_types = list(dict.fromkeys(label(task["type"], TASK_TYPES) for task in tasks))
    inputs = input_records(config, tasks, metadata, input_names_zh)
    public = {key: metadata[key] for key in EDITORIAL_FIELDS if key in metadata}
    historical = metadata.get("splitScope")
    if historical and (historical.get("task"), historical.get("protocol")) != (source_default, default["defaultProtocol"]):
        public.pop("split", None)
    if "auditDetails" in public:
        audit = public["auditDetails"]
        old_task = audit.get("defaultTask", source_default)
        old_protocol = audit.get("defaultProtocol", default["defaultProtocol"])
        if (old_task, old_protocol) != (source_default, default["defaultProtocol"]):
            public.pop("auditDetails")
    sources = public_resources(config, metadata)
    preview = selected_preview(media, inputs, aliases, input_names_zh)
    return {
        "id": slug,
        **public,
        **preview,
        "name": metadata.get("name") or config["name"],
        "full": metadata.get("full") or config["name"],
        "version": config.get("version"),
        "task": label(default["type"], TASK_TYPES),
        "tasks": task_types,
        "defaultTask": default["id"],
        "defaultProtocol": default["defaultProtocol"],
        "taskDetails": tasks,
        "metric": label(default["metric"], METRIC_LABELS),
        "license": config.get("license") or metadata.get("license"),
        "inputs": inputs,
        "structure": data_structure(tasks, inputs, metadata),
        "resources": sources,
        "source": next((item["url"] for item in sources if item.get("kind") == "source"), public.get("source")),
    }


def load_publications(root, config_root):
    directory = root / "metadata"
    with (directory / "task-descriptions.tsv").open(encoding="utf-8", newline="") as handle:
        descriptions = {}
        for row in csv.DictReader(handle, delimiter="\t"):
            key = row["task"]
            if key in descriptions or not all(row.get(field) for field in ("description", "descriptionZh")):
                raise ValueError(f"Invalid or duplicate task description for {key!r}")
            descriptions[key] = row
    with (directory / "input-name-translations.tsv").open(encoding="utf-8", newline="") as handle:
        input_names_zh = {name.casefold(): name_zh for name, name_zh in csv.reader(handle, delimiter="\t")}
    publications = indexed_metadata(directory / "publications.json")
    editorial = indexed_metadata(directory / "editorial.json")
    additions = indexed_metadata(directory / "additions.json")
    previews = indexed_metadata(directory / "previews.json")
    review_path = directory / "license-review.json"
    reviews = json.loads(review_path.read_text(encoding="utf-8")) if review_path.exists() else {}
    if not isinstance(reviews, dict):
        raise ValueError(f"{review_path.name}: expected an object keyed by publication ID")
    for slug, review in reviews.items():
        if not isinstance(review, dict) or review.get("status") not in {"confirmed", "restricted", "unknown"}:
            raise ValueError(f"{review_path.name}/{slug}: invalid license status")
        if not all(isinstance(review.get(key), str) and review[key].strip() for key in ("name", "note", "noteZh")):
            raise ValueError(f"{review_path.name}/{slug}: missing license name or bilingual notes")
        if review.get("url") is not None and not public_url(review["url"]):
            raise ValueError(f"{review_path.name}/{slug}: invalid public license URL")
    aliases = json.loads((directory / "preview-field-aliases.json").read_text(encoding="utf-8"))["aliases"]
    if set(aliases) - set(previews):
        raise ValueError("Preview aliases refer to unrecognized releases")
    all_editorial = editorial | additions
    if editorial.keys() & additions.keys():
        raise ValueError("An editorial id is present in both metadata files")
    seen = Counter()
    releases = []
    for group in publications.values():
        subsets = group.get("subsets")
        published_releases = subsets or [group]
        children = []
        for publication in published_releases:
            slug = publication["id"]
            seen[slug] += 1
            if slug not in all_editorial:
                raise ValueError(f"No editorial metadata for {slug}")
            release = release_row(
                publication, all_editorial[slug], previews.get(slug, {}),
                config_root, aliases.get(slug, {}), descriptions, input_names_zh,
                prefix=slug if group["id"] == "met_meme" else None,
            )
            if slug in reviews:
                review = reviews[slug]
                release["licenseReview"] = {
                    key: review.get(key) for key in ("name", "url", "status", "note", "noteZh")
                }
                if review["status"] == "confirmed":
                    release["license"] = review["name"]
            children.append(release)
        releases.append({"id": group["id"], "name": group["name"], "subsets": children} if subsets else children[0])
    if any(count != 1 for count in seen.values()) or set(all_editorial) != set(seen) or set(previews) - set(seen):
        raise ValueError("Publication release IDs and editorial or preview metadata diverge")
    if set(reviews) - set(seen):
        raise ValueError("License reviews refer to unrecognized releases")
    return releases
