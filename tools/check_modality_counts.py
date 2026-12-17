#!/usr/bin/env python3
"""Validate configured task inputs and the separately declared sample previews."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "catalog-data" / "v1"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def issue(failures, slug, message):
    failures.append(f"{slug}: {message}")


def check():
    index = read(DATA / "index.json")
    failures = []
    counts = {"tasks": 0, "previews": 0, "unavailable": 0}
    for dataset in index:
        slug = dataset["id"]
        detail = read(DATA / "details" / f"{slug}.json")
        fields = {value["field"] for value in detail["inputs"]}
        if detail["inputs"] != dataset["inputs"]:
            issue(failures, slug, "index and detail have different input declarations")
        if detail.get("taskDetails") != dataset.get("taskDetails"):
            issue(failures, slug, "index and detail have different task declarations")
        for task in detail.get("taskDetails", []):
            counts["tasks"] += 1
            referenced = task.get("inputFields", [])
            unknown = set(referenced) - fields
            if unknown or not referenced:
                issue(failures, slug, f'{task["id"]}: invalid task fields {sorted(unknown)}')
            protocols = {protocol["id"] for protocol in task.get("protocols", [])}
            default = task.get("defaultProtocol")
            if default and default not in protocols:
                issue(failures, slug, f'{task["id"]}: default protocol absent from the declared protocols')

        preview = detail["preview"]
        sample_path = DATA / "samples" / f"{slug}.json"
        if preview["kind"] == "unavailable":
            if sample_path.is_file() and read(sample_path):
                issue(failures, slug, "unavailable preview has sample records")
            if not all((preview.get("reason") or {}).get(language) for language in ("en", "zh")):
                issue(failures, slug, "unavailable preview lacks bilingual reason")
            counts["unavailable"] += 1
            continue
        if not sample_path.is_file():
            issue(failures, slug, "missing sample manifest for an available preview")
            continue
        manifest = read(sample_path)
        declared = len(detail.get("previewInputs", detail["inputs"]))
        counts["previews"] += 1
        if isinstance(manifest, dict):
            columns = (manifest.get("source") or {}).get("columns") or []
            if len(columns) != declared:
                issue(failures, slug, f"expected {declared} preview fields, found {len(columns)} upstream columns")
            continue
        if not isinstance(manifest, list) or not manifest:
            issue(failures, slug, "available preview has no records")
            continue
        for index_in_manifest, sample in enumerate(manifest):
            seen = len(sample.get("modalities") or [])
            if seen != declared:
                issue(failures, slug, f"record {index_in_manifest} has {seen} preview views, expected {declared}")
    return failures, counts, len(index)


if __name__ == "__main__":
    failures, counts, total = check()
    for failure in failures:
        print(f"FAIL {failure}")
    print(f'{total} routes, {counts["tasks"]} tasks, {counts["previews"]} available previews, '
          f'{counts["unavailable"]} unavailable previews, {len(failures)} findings')
    raise SystemExit(bool(failures))
