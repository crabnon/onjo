"""Check the vector artwork against the icon manifest and linear RGB model."""

import json
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIGURES = ROOT / "paper/markdown/figures"
ICONS = ROOT / "data/icons"
PALETTE = list(json.loads((ROOT / "data/upstream.json").read_text())["vibrant"].values())
HREF = "{http://www.w3.org/1999/xlink}href"


def channels(color):
    return bytes.fromhex(color[1:])


def linear(channel):
    x = channel / 255
    return x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4


def encode(x):
    x = min(1, max(0, x))
    return round(255 * (12.92 * x if x <= 0.0031308 else 1.055 * x ** (1 / 2.4) - 0.055))


def artwork(node):
    return node.tag, node.attrib, [artwork(child) for child in node]


class VectorFigures(unittest.TestCase):
    def test_sources(self):
        manifest = json.loads((ICONS / "manifest.json").read_text())["icons"]
        files = sorted(FIGURES.glob("*.svg"))
        self.assertEqual(len(files), 8)
        for path in files:
            root = ET.parse(path)
            self.assertFalse(root.findall(".//{*}image"), path.name)
            for group in root.findall(".//{*}g"):
                name = group.get("id", "")
                if name.startswith("lucide-"):
                    index = int(name.removeprefix("lucide-"))
                    original = ET.parse(ICONS / manifest[index]["name"]).getroot()
                    self.assertEqual(list(map(artwork, group)), list(map(artwork, original)))

    def check_panel(self, panel, background, indices, alphas):
        self.assertEqual(channels(panel[0].get("fill")), background)
        self.assertEqual(len(panel) - 1, len(indices) * len(alphas))
        for pos, item in enumerate(panel[1:]):
            row, column = divmod(pos, len(indices))
            index = indices[column]
            self.assertEqual(item.get(HREF), f"#lucide-{index}")
            source = channels(PALETTE[index % 7])
            expected = bytes(
                encode(linear(b) + alphas[row] * (linear(s) - linear(b)))
                for s, b in zip(source, background, strict=True)
            )
            self.assertEqual(channels(item.get("color")), expected)

    def test_examples(self):
        root = ET.parse(FIGURES / "icon-examples-light.svg")
        panels = [g for g in root.findall(".//{*}g") if g.get("id", "").startswith("source-")]
        for panel, bg in zip(panels, (255, 24), strict=True):
            self.check_panel(panel, bytes([bg] * 3), [42, 43, 30, 227, 74, 278, 230], [0.6, 1, 1.4])

    def test_gallery(self):
        panels = []
        for page in (1, 2):
            root = ET.parse(FIGURES / f"background-gallery-{page}.svg")
            panels.extend(
                g for g in root.findall(".//{*}g") if g.get("id", "").startswith("source-")
            )
        self.assertEqual(len(panels), 16)
        for row, index in enumerate([4, 0, 5, 2, 1, 3, 6, None]):
            bg = (
                bytes([36] * 3)
                if index is None
                else bytes(round(255 * (0.9 * (x / 255) + 0.1)) for x in channels(PALETTE[index]))
            )
            for column in range(2):
                self.check_panel(panels[2 * row + column], bg, range(300), [column + 1])
