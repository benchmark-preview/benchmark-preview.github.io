"""Build WESAD preview rows from a verified, subject-disjoint split."""
import argparse
import hashlib
from pathlib import Path
import sys

from build_addition_previews import ROOT, ROLES, read_json, verify_archive, write_previews


CONDITIONS_ZH = {"baseline": "基线", "stress": "压力", "amusement": "愉悦", "meditation": "冥想"}
EXCERPT_SECONDS = 2
PREVIEW_SAMPLES = {"train": "baseline", "val": "stress", "test": "amusement"}


def excerpt(field, trace):
    values = trace["values"]
    rate = trace["sampling_hz"]
    stride = 5 if rate == 700 else 1
    preview = values[:, :EXCERPT_SECONDS * rate:stride]
    rows = [",".join(trace["channel_names"])]
    rows.extend(",".join(f"{reading:.6g}" for reading in point) for point in preview.T)
    return {
        "name": field, "status": "inline", "renderer": "series",
        "sampleStepSeconds": stride / rate, "content": "\n".join(rows),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("split_report", type=Path)
    parser.add_argument("--benchmark", type=Path, default=ROOT.parent / "AppleBench")
    args = parser.parse_args()
    benchmark = args.benchmark.resolve()
    sys.path.insert(0, str(benchmark))
    from multibench100.datasets.wesad.decode import decode

    split_report = args.split_report.resolve()
    base = split_report.parents[2]
    config = read_json(benchmark / "multibench100/datasets/wesad/config.json")
    split = read_json(split_report)
    task = config["default_task"]
    fields = config["tasks"][task]["input_modalities"]
    if (split["task"], split["protocol"]) != (task, config["default_protocol"]):
        raise ValueError("Split report does not match the WESAD recipe")
    manifest = read_json(base / "processed" / split["preprocess"] / "samples.json")
    raw = base / "raw"
    verify_archive(raw, config, "WESAD.zip")
    files = read_json(base / "download_report.json")["artifacts"]["files"]
    recorded, = (item for item in files if item["path"] == "WESAD.zip")
    with (raw / "WESAD.zip").open("rb") as archive:
        if hashlib.file_digest(archive, "sha256").hexdigest() != recorded["sha256"]:
            raise ValueError("WESAD archive differs from the verified local download")

    previews = []
    for role in ROLES:
        ids = set(split["artifacts"]["roles"][role])
        condition = PREVIEW_SAMPLES[role]
        sample = next(row for row in manifest if row["sample_id"] in ids
                      and row["targets"]["condition"] == condition
                      and not any(row["missing_modality_mask"].values()))
        decoded = decode(sample["modalities"], raw_dir=raw)
        previews.append({
            "id": sample["sample_id"], "task": task, "split": role,
            "label": condition, "targets": sample["targets"],
            "labelNoteEn": f"Condition: {condition}. Each trace starts at the same point in the 60-second window and shows its first 2 seconds. Chest traces display every fifth reading. Wrist traces display every reading.",
            "labelNoteZh": f"实验条件为{CONDITIONS_ZH[condition]}。各曲线展示同一个 60 秒窗口的开头 2 秒。胸部信号每 5 个读数展示 1 个，腕部信号展示该片段内的所有读数。",
            "modalities": [excerpt(field, decoded[field]) for field in fields],
        })
    write_previews([{"id": "wesad", "samples": previews}])
    print(f"WESAD: {len(previews)} verified samples, {sum(len(row['modalities']) for row in previews)} traces")


if __name__ == "__main__":
    main()
