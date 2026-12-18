"""Build website previews from the verified AppleBench addition splits.

Run from the site checkout with the AppleBench Python environment. The evidence
report supplies the exact prepared run for each dataset. Put the benchmark's
pyshp dependency on PYTHONPATH for BAMspecies. No source IDs, source
text, protein sequences, or personal sensor traces are written into the website.
"""
import argparse
from collections.abc import Mapping
import hashlib
import importlib
import json
from math import isfinite
from pathlib import Path
import sys

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MOTION = {"uci_mex", "uci_daily_sports", "uci_wisdm", "uci_realdisp"}
DECODERS = MOTION | {"radiotalk", "treesatai_s1_s2", "bamspecies"}
WRAPPER_FIELDS = {"source_modality", "input_structure", "pre_extracted", "notes"}
ROLES = ("train", "val", "test")
# UCI dataset 224 specifies this exact order in Additional Variable Information.
GAS_FEATURES = (
    "Steady-state resistance change ΔR / 稳态电阻变化",
    "Normalized resistance change / 归一化电阻变化",
    "Rising EMA α=0.001 / 上升段指数移动平均",
    "Rising EMA α=0.01 / 上升段指数移动平均",
    "Rising EMA α=0.1 / 上升段指数移动平均",
    "Decaying EMA α=0.001 / 衰减段指数移动平均",
    "Decaying EMA α=0.01 / 衰减段指数移动平均",
    "Decaying EMA α=0.1 / 衰减段指数移动平均",
)
UCI_FIELDS = {
    "uci_air_quality": {
        "T": "Air temperature / 气温 (°C)",
        "RH": "Relative humidity / 相对湿度 (%)",
        "AH": "Absolute humidity / 绝对湿度",
    },
    "uci_beijing_pm25": {
        "pm2.5": "Current-hour PM₂.₅ / 当前小时 PM₂.₅ (µg/m³)",
        "DEWP": "Dew point / 露点 (°C)",
        "TEMP": "Air temperature / 气温 (°C)",
        "PRES": "Pressure / 气压 (hPa)",
        "cbwd": "Wind direction / 风向",
        "Iws": "Cumulated wind speed / 累计风速 (m/s)",
        "Is": "Cumulated snowfall hours / 累计降雪 (h)",
        "Ir": "Cumulated rainfall hours / 累计降雨 (h)",
    },
    "uci_appliances_energy": {
        "Press_mm_hg": "Airport pressure / 机场气压 (mmHg)",
        "RH_out": "Outdoor relative humidity / 户外相对湿度 (%)",
        "T_out": "Outdoor temperature / 户外温度 (°C)",
        "Tdewpoint": "Dew point / 露点 (°C)",
        "Visibility": "Visibility / 能见度 (km)",
        "Windspeed": "Wind speed / 风速 (m/s)",
    },
}
# Publish fact-like numeric fields with clear meaning and no personal identifiers.
PUBLIC_NUMERIC_FIELDS = {
    "ag_news_popularity": {
        "n_tokens_content": "Published article token count / 发布方正文词元数",
        "average_token_length": "Published mean token length / 发布方平均词元长度",
        "num_keywords": "Keyword count / 关键词数",
    },
    "ag_jc_penney": {"average_product_rating": "Average product rating / 平均商品评分"},
    "ag_wine": {"points": "Wine score / 葡萄酒评分"},
    "ag_airbnb": {"accommodates": "Guest capacity / 可容纳住客数"},
}


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and isfinite(value)


def verify_archive(raw, config, name):
    entry, = (entry for entry in config["download_files"] if entry["path"] == name)
    path = raw / name
    if path.stat().st_size != entry["size"]:
        raise ValueError(f"Unexpected byte count for {path}")
    if check := entry.get("publisher_checksum"):
        algorithm, expected = check.split(":", 1)
        with path.open("rb") as handle:
            actual = hashlib.file_digest(handle, algorithm).hexdigest()
        if actual != expected:
            raise ValueError(f"Publisher checksum mismatch for {path}")


def archive_names(slug, references):
    names = set()
    for value in references.values():
        if isinstance(value, dict):
            names.update(value[key] for key in ("archive", "polygon_archive") if key in value)
            if slug == "radiotalk":
                names.add(value["path"])
    return names


def inline(field, values):
    if isinstance(values, dict):
        values = "\n".join(f"{key}  {value}" for key, value in values.items())
    return {"name": field, "status": "inline", "content": values, "renderer": "summary"}


def describe_attributes(slug, field, values):
    values = {key.strip(): value for key, value in values.items() if key not in WRAPPER_FIELDS}
    if slug.startswith("ag_"):
        safe_numeric = PUBLIC_NUMERIC_FIELDS.get(slug, {})
        return {
            safe_numeric.get(key, key): f"{value:.5g}" if key in safe_numeric and is_number(value)
            else "Present / 有值" if value is not None and value != "" else "Missing / 缺失"
            for key, value in values.items()
        }
    if slug == "uci_appliances_energy" and field == "house_sensors":
        temperature = [values[f"T{i}"] for i in range(1, 10) if i != 6]
        humidity = [values[f"RH_{i}"] for i in range(1, 10) if i != 6]
        return {
            "Indoor sensors / 室内传感器数": len(temperature),
            "Indoor temperature range / 室内温度范围 (°C)": f"{min(temperature):.1f} – {max(temperature):.1f}",
            "Indoor mean temperature / 室内平均温度 (°C)": f"{np.mean(temperature):.1f}",
            "Indoor humidity range / 室内相对湿度范围 (%)": f"{min(humidity):.1f} – {max(humidity):.1f}",
            "North-side outdoor temperature / 建筑北侧户外温度 (°C)": f"{values['T6']:.1f}",
            "North-side outdoor relative humidity / 建筑北侧户外相对湿度 (%)": f"{values['RH_6']:.1f}",
        }
    names = UCI_FIELDS[slug]
    return {
        names.get(key, key): f"{value:.5g}" if is_number(value)
        else value if isinstance(value, str) else "Missing / 缺失"
        for key, value in values.items()
    }


def summarize_vector(value):
    return {
        "Features / 特征数": value.size,
        "Minimum / 最小值": f"{value.min():.4g}",
        "Maximum / 最大值": f"{value.max():.4g}",
        "Mean / 均值": f"{value.mean():.4g}",
        "Standard deviation / 标准差": f"{value.std():.4g}",
    }


def motion_trace(field, value):
    # Use windowed, normalized variation across standardized channels to avoid
    # publishing recordings or mixing channels with different physical units.
    channels = np.asarray(value, dtype=float)
    if channels.ndim != 2 or not np.isfinite(channels).all() or channels.shape[1] < 2:
        raise ValueError(f"Unexpected motion signal shape or values for {field}")
    channels -= channels.mean(axis=1, keepdims=True)
    scale = channels.std(axis=1, keepdims=True)
    channels /= np.where(scale > 0, scale, 1)
    windows = np.array_split(channels, min(16, channels.shape[1]), axis=1)
    energy = np.asarray([np.sqrt(np.square(window).mean()) for window in windows])
    peak = energy.max()
    if peak:
        energy /= peak
    content = "Relative motion variation / 相对运动变化\n" + "\n".join(f"{x:.3f}" for x in energy)
    return {"name": field, "status": "inline", "renderer": "series", "content": content}


def satellite_preview(field, value, mask, number):
    from PIL import Image, PngImagePlugin

    if field == "optical":
        channels = value[:, :, [2, 1, 0]]
        change = "Sentinel-2 B04/B03/B02 RGB composite, contrast stretched and enlarged."
    else:
        channels = value[:, :, :1]
        change = "Sentinel-1 VV grayscale, contrast stretched and enlarged."
    visible = channels[mask]
    low = visible.min(axis=0)
    scale = visible.max(axis=0) - low
    pixels = np.rint(np.clip((channels - low) / np.where(scale > 0, scale, 1), 0, 1) * 255)
    pixels[~mask] = 0
    pixels = pixels.astype(np.uint8)
    if field == "sar":
        pixels = pixels[:, :, 0]
    image = Image.fromarray(pixels).resize((144, 144), Image.Resampling.NEAREST)
    info = PngImagePlugin.PngInfo()
    info.add_text("Source", "TreeSatAI Benchmark Archive, https://doi.org/10.5281/zenodo.6780578")
    info.add_itxt("Creator", "Christian Schulz, Steve Ahlswede, Christiano Gava, Patrick Helber, "
                  "Benjamin Bischke, Florencia Arias, Michael Förster, Jörn Hees, Begüm Demir, and Birgit Kleinschmit")
    info.add_text("License", "CC BY 4.0, https://creativecommons.org/licenses/by/4.0/")
    info.add_text("Changes", change)
    rel = Path("preview-assets/treesatai_s1_s2/addition-preview") / str(number) / f"{field}.png"
    destination = ROOT / rel
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, pnginfo=info)
    return {"name": field, "status": "exported", "extension": ".png", "url": f"/{rel.as_posix()}"}


def modality_preview(slug, field, value, number, decoded):
    if slug.startswith("ag_"):
        if field == "text":
            text = value["value"]
            tokens = text.split()
            return inline(field, {
                "Characters / 字符数": len(text),
                "Whitespace-delimited tokens / 按空白分词的词元数": len(tokens),
                "Lines / 行数": len(text.splitlines()),
                "Mean token length / 平均词元长度": f"{np.mean([len(token) for token in tokens]):.1f}"
                if tokens else "—",
            })
        return inline(field, describe_attributes(slug, field, value))
    if slug == "biosnap":
        if field == "protein_sequence":
            return inline(field, {"Amino acid residues / 氨基酸残基数": len(value)})
        return inline(field, {"SMILES characters / SMILES 字符数": len(value)})
    if slug == "treesatai_s1_s2":
        return satellite_preview(field, value, decoded.input_valid_mask[field], number)
    if slug == "bamspecies":
        if field == "rgb":
            return inline(field, {"Crown crop dimensions / 树冠裁块尺寸": " × ".join(map(str, value.shape))})
        return inline(field, {"LiDAR returns / LiDAR 回波数": len(value), "XYZ dimensions / XYZ 坐标维度": value.shape[1]})
    if slug in MOTION:
        if field == "depth":
            frames, height, width = value.shape
            lower, median, upper = np.percentile(value, [10, 50, 90])
            return inline(field, {
                "Depth frames / 深度帧数": frames,
                "Frame dimensions / 单帧尺寸": f"{width} × {height}",
                "Encoded depth median / 编码深度中位数": f"{median:.4g}",
                "Encoded depth 10th–90th percentile / 编码深度第 10–90 百分位": f"{lower:.4g} – {upper:.4g}",
            })
        return motion_trace(field, value)
    if slug == "radiotalk":
        return inline(field, summarize_vector(value))
    if slug == "uci_gas_sensor_drift":
        features = value["value"]
        if len(features) != 8 or not all(is_number(v) for v in features):
            raise ValueError(f"Unexpected gas-response descriptor {field}")
        return inline(field, {label: f"{value:.5g}" for label, value in zip(GAS_FEATURES, features, strict=True)})
    return inline(field, describe_attributes(slug, field, value))


def candidate_samples(manifest, roles, fields):
    ids_by_role = {role: set(roles.get(role, [])) for role in ROLES}
    candidates = {}
    for sample in manifest:
        sample_id = sample["sample_id"]
        values = sample["modalities"]
        mask = sample.get("missing_modality_mask", {})
        if not all(values.get(field) is not None and not mask.get(field, False) for field in fields):
            continue
        for role, ids in ids_by_role.items():
            if sample_id in ids:
                candidates.setdefault(role, []).append(sample)
    chosen = [(role, candidates[role][0]) for role in ROLES if candidates.get(role)]
    if not chosen:
        raise ValueError("No sample has all paired inputs in the verified split")
    for role in ROLES:
        if len(chosen) == len(ROLES):
            break
        options = candidates.get(role, [])
        if len(options) > 1:
            chosen.append((role, options[len(options) // 2]))
    if len({sample["sample_id"] for _, sample in chosen}) != 3:
        raise ValueError("Expected three distinct preview samples")
    return chosen


def build_one(slug, item, row, benchmark):
    evidence = benchmark / item["evidence"]
    if evidence.parents[2].parent.name != slug:
        raise ValueError(f"Evidence release mismatch for {slug}")
    split = read_json(evidence)
    base = evidence.parents[2]
    config = read_json(benchmark / "multibench100/datasets" / slug / "config.json")
    fields = [entry["field"] for entry in row["inputs"]]
    manifest = read_json(base / "processed" / split["preprocess"] / "samples.json")
    chosen = candidate_samples(manifest, split["artifacts"]["roles"], fields)
    raw = base / "raw"
    checked = set()
    decoder = None
    if slug in DECODERS:
        module, function = config["decoder"].split(":")
        decoder = getattr(importlib.import_module(module), function)
    samples = []
    for number, (role, sample) in enumerate(chosen, 1):
        values = {field: sample["modalities"][field] for field in fields}
        decoded = None
        if decoder:
            for archive in archive_names(slug, values) - checked:
                verify_archive(raw, config, archive)
                checked.add(archive)
            decoded = decoder(values, raw_dir=raw, prepared_root=base)
            values = decoded.modalities if slug == "treesatai_s1_s2" else decoded
            if not isinstance(values, Mapping):
                raise ValueError(f"{slug} decoder did not return mapped inputs")
        modalities = [modality_preview(slug, field, values[field], number, decoded) for field in fields]
        if not all(modality.get("content") or modality.get("url") for modality in modalities):
            raise ValueError(f"Empty preview in {slug}")
        samples.append({"id": f"{slug}:preview-{number}", "task": row["defaultTask"], "split": role, "modalities": modalities})
    print(f"{slug}: {len(samples)} samples; {sum(len(sample['modalities']) for sample in samples)} tiles", flush=True)
    return {"id": slug, "samples": samples}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--benchmark", type=Path, default=ROOT.parent / "AppleBench")
    parser.add_argument("--evidence", type=Path, default=Path("tmp/pool35/site_additions_evidence.json"))
    args = parser.parse_args()
    benchmark = args.benchmark.resolve()
    sys.path.insert(0, str(benchmark))
    additions = {row["id"] for row in read_json(ROOT / "metadata/additions.json")}
    rows = {row["id"]: row for row in read_json(ROOT / "catalog.json")}
    evidence = {item["id"]: item for item in read_json(benchmark / args.evidence)}
    if evidence.keys() != additions:
        raise ValueError("Evidence and site additions differ")
    previews = [build_one(slug, item, rows[slug], benchmark) for slug, item in evidence.items()]

    write_previews(previews)


def write_previews(previews):
    # Keep existing entries and their serialized formatting untouched.
    replaced = {entry["id"] for entry in previews}
    path = ROOT / "metadata/previews.json"
    source = path.read_text(encoding="utf-8")
    lines = source.splitlines(keepends=True)
    if lines[0].strip() != "[" or lines[-1].strip() != "]":
        raise ValueError("Unexpected preview metadata layout")
    existing = []
    for line in lines[1:-1]:
        entry = json.loads(line.strip().removesuffix(","))
        if entry["id"] not in replaced:
            existing.append(line.strip().removesuffix(","))
    new = [json.dumps(entry, ensure_ascii=False, allow_nan=False) for entry in previews]
    result = "[\n" + ",\n".join(existing + new) + "\n]\n"
    temporary = path.with_suffix(".json.new")
    temporary.write_text(result, encoding="utf-8")
    temporary.replace(path)


if __name__ == "__main__":
    main()
