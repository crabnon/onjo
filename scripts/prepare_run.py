"""Stage the evaluation scripts with their expected relative paths and empty outputs."""

import argparse
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def prepare(destination):
    destination.mkdir(parents=True, exist_ok=False)
    work = destination / "experiments" / "evaluation"
    work.mkdir(parents=True)
    for name in ("figures", "results"):
        (work / name).mkdir()
    shutil.copy2(ROOT / "data/upstream.json", destination)
    shutil.copytree(ROOT / "data/icons", work / "assets")
    for folder in ("experiments", "experiments/browser", "paper/figures"):
        for path in (ROOT / folder).iterdir():
            if path.is_file() and path.suffix in {".py", ".json", ".js", ".html", ".txt"}:
                shutil.copy2(path, work)
    return work


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="new directory for this run")
    print(prepare(parser.parse_args().destination).resolve())
