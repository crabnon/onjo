"""Sequential browser timing sweeps; preserve raw block means and provenance."""

import hashlib
import json
import time
from pathlib import Path

from browser_driver import command, read

P = Path(__file__).resolve().parent
script = (P / "timing_sweep.js").read_text()
for browser in ["chrome", "firefox", "webkit"]:
    s = "opacity-" + browser
    print(browser + ": preparing", flush=True)
    command(s, "goto", "http://127.0.0.1:8767/browser.html")
    code = """
async (page) => {
  await page.waitForFunction(() => window.ready || window.loadError);
  await page.evaluate(SWEEP_SCRIPT);
  await page.evaluate(() => {
    setTimeout(async () => {
      try {
        window.sweepResult = await runTimingSweep();
      } catch (error) {
        window.sweepError = error.stack;
      }
    }, 0);
  });
}
""".replace("SWEEP_SCRIPT", json.dumps(script))
    command(s, "run-code", code)
    while True:
        time.sleep(5)
        status = read(
            s,
            "({done:!!window.sweepResult,error:window.sweepError||window.loadError,progress:window.sweepProgress})",
        )
        if status.get("error"):
            raise RuntimeError(status["error"])
        if status.get("done"):
            break
        print(browser + ": " + str(status.get("progress")), flush=True)
    data = read(s, "window.sweepResult")
    assert len(data["stats"]) == 161 and len(data["records"]) == 161 * 25
    assert data["frames"] == 80500
    assert all(len([r for r in data["records"] if r["alpha"] == a]) == 25 for a in data["alphas"])
    data["browser_name"] = browser
    data["hashes"] = {
        name: hashlib.sha256((P / name).read_bytes()).hexdigest()
        for name in [
            "browser.js",
            "timing_sweep.js",
            "timing-protocol-v5.json",
            "assets/manifest.json",
        ]
    }
    (P / "results" / f"timing-sweep-{browser}.json").write_text(json.dumps(data, indent=2) + "\n")
    med = [x["medianMs"] for x in data["stats"]]
    print(
        browser
        + f": completed, median range {min(med):.4f}–{max(med):.4f} ms, elapsed {data['elapsedMs'] / 1000:.1f} s",
        flush=True,
    )
