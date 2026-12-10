#!/usr/bin/env python3
"""Check that every dataset's declared modality count matches its preview data.

For local sample manifests the check compares the number of declared inputs with
the number of modality entries in each sample. Upstream sample manifests compare
the input count with the number of source columns.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "catalog-data" / "v1"

failures = []
checked = 0
for detail_path in sorted((DATA / "details").glob("*.json")):
    detail = json.loads(detail_path.read_text())
    slug = detail["id"]
    declared = len(detail.get("inputs") or [])
    sample_path = DATA / "samples" / f"{slug}.json"
    if not sample_path.is_file():
        failures.append((slug, declared, "no sample manifest"))
        continue
    manifest = json.loads(sample_path.read_text())
    checked += 1
    if isinstance(manifest, dict):
        columns = (manifest.get("source") or {}).get("columns") or []
        shown = len(columns)
        if shown != declared:
            failures.append((slug, declared, f"upstream columns {shown}"))
        continue
    for index, sample in enumerate(manifest):
        shown = len(sample.get("modalities") or [])
        if shown != declared:
            failures.append((slug, declared, f"sample {index} modalities {shown}"))
            break

for slug, declared, reason in failures:
    print(f"FAIL {slug}: declared {declared}, {reason}")
print(f"{checked - len(failures)}/{checked} datasets consistent")
sys.exit(1 if failures else 0)
