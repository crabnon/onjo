"""Check the README counts, browser inputs and timing samples."""

import argparse
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVALUATION = ROOT / "experiments"
RESULTS = ROOT / "results"
RECORDED = json.loads((RESULTS / "source-hashes.json").read_text())
COUNTS = (
    "n",
    "improved",
    "unchanged",
    "worsened",
    "clipped",
    "gained3",
    "lost3",
    "gained45",
    "lost45",
)


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load(path, protocol_hash, suite, background, *, replay=False):
    record = json.loads(path.read_text())
    hashes = {
        "protocol_sha256": protocol_hash,
        "script_sha256": sha256(EVALUATION / "numerical.py")
        if replay
        else RECORDED["numerical.py"],
    }
    for key, expected in hashes.items():
        if record[key] != expected:
            raise ValueError(f"{path.name}: {key} mismatch")
    if record["suite"] != suite or record.get("background") != background:
        raise ValueError(f"{path.name}: wrong population")
    return record["results"]


def check_population(suite, backgrounds, size, config, summary, protocol_hash, replay):
    total = Counter()
    for bg in backgrounds:
        name = f"full-{bg[1:]}.json" if bg else "stress.json"
        saved = load(RESULTS / name, protocol_hash, suite, bg)
        fresh = load(replay / name, protocol_hash, suite, bg, replay=True) if replay else None
        for method in config["methods"]:
            row = saved[method]
            if (
                row["n"] != size
                or sum(row[k] for k in ("improved", "unchanged", "worsened")) != size
            ):
                raise ValueError(f"{name} at {method}: incomplete counts")
            if row["gained3"] > row["improved"] or row["lost3"] > row["worsened"]:
                raise ValueError(f"{name} at {method}: invalid threshold counts")
            csv_row = summary[suite, bg or "regular RGB grid", method]
            for key in COUNTS:
                if row[key] != int(csv_row[key]):
                    raise ValueError(f"{name} at {method}: CSV mismatch for {key}")
                if fresh is not None and row[key] != fresh[method][key]:
                    raise ValueError(f"{name} at {method}: replay mismatch for {key}")
        total.update({k: saved["1.1"][k] for k in COUNTS})
    return total


def report(label, counts):
    n = counts["n"]
    print(f"{label} ({n:,} pairs)")
    for key in ("improved", "unchanged", "worsened", "gained3", "lost3"):
        print(f"  {key:10} {counts[key]:12,}  {100 * counts[key] / n:.4f}%")

    table = (ROOT / "README.md").read_text().split("## Results\n", 1)[1]
    rows = [line for line in table.splitlines() if line.startswith(f"| [{label}]")]
    expected = [f"{n:,}"] + [
        f"{100 * counts[key] / n:.4f}%" for key in ("improved", "worsened", "gained3", "lost3")
    ]
    if len(rows) != 1 or [cell.strip() for cell in rows[0].split("|")[2:-1]] != expected:
        raise ValueError(f"README table disagrees with recorded counts for {label}")


def check_browser_inputs():
    icons = ROOT / "data/icons"
    manifest = icons / "manifest.json"
    entries = json.loads(manifest.read_text())["icons"]
    if len({entry["name"] for entry in entries}) != 300:
        raise ValueError("Expected 300 distinct icons")
    for entry in entries:
        if sha256(icons / entry["name"]) != entry["sha256"]:
            raise ValueError(f"Icon checksum mismatch: {entry['name']}")
    inputs = {
        "browser.js": RECORDED["browser.js"],
        "timing_sweep.js": RECORDED["timing_sweep.js"],
        "timing-protocol-v5.json": sha256(EVALUATION / "browser/timing-protocol-v5.json"),
        "assets/manifest.json": sha256(manifest),
    }
    for browser in ("chrome", "firefox", "webkit"):
        run = json.loads((RESULTS / f"timing-sweep-{browser}.json").read_text())
        blocks = Counter(block["alpha"] for block in run["records"])
        if run["hashes"] != inputs or blocks != {i / 40: 25 for i in range(-80, 81)}:
            raise ValueError(f"{browser}: timing inputs or sample counts differ")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replay", type=Path, help="fresh full and stress results directory")
    args = parser.parse_args()
    check_browser_inputs()
    protocol = EVALUATION / "protocol.json"
    config = json.loads(protocol.read_text())
    protocol_hash = sha256(protocol)
    sweep = json.loads((RESULTS / "pair-sweep.json").read_text())
    if (
        sweep["script_sha256"] != RECORDED["figure1_data.py"]
        or sweep["plan"]["protocol_sha256"] != protocol_hash
    ):
        raise ValueError("Pair sweep provenance mismatch")
    with (RESULTS / "summary.csv").open(newline="") as file:
        summary = {(r["suite"], r["background"], r["method"]): r for r in csv.DictReader(file)}
    fixed = check_population(
        "full", config["backgrounds"], 256**3, config, summary, protocol_hash, args.replay
    )
    stress = config["stress"]
    size = (stress["source_grid"] * stress["background_grid"]) ** 3
    grid = check_population("stress", [None], size, config, summary, protocol_hash, args.replay)
    report("Fixed backgrounds", fixed)
    report("Stress grid", grid)


if __name__ == "__main__":
    main()
