# Reproduce the experiments

For the two headline rows, follow the [numerical replay](../results/REPRODUCTION.md#fresh-run). For the wider evaluation, stage the evaluation programs in a new directory. This restores their expected relative paths and leaves the [recorded results](../results/) untouched.

```sh
work=$(python3 scripts/prepare_run.py runs/replay) && cd "$work"
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python numerical.py --suite verify
python numerical.py --suite full
python numerical.py --suite sweep
python numerical.py --suite stress
python pairs.py
```

Use Python 3.12. The [protocol](protocol.json) follows earlier pilots. Completed backgrounds can resume when their hashes match. Choose a new run directory for an independent replay. Source levels are spaced in encoded sRGB and decoded before linear-light arithmetic. The [pair evaluation](pairs.py) measures color separation and mergers after quantization.

## Browser timings

Serve the staged working directory with `python3 -m http.server 8767 --bind 127.0.0.1`. In another terminal in that directory, use `@playwright/cli@0.1.19` on PATH with Chrome, Firefox and WebKit installed.

```sh
for browser in chrome firefox webkit; do
  playwright-cli -s="opacity-$browser" open --browser="$browser"
  python3 browser_driver.py --browser "$browser"
done
python3 run_timing_sweep.py
```

The driver checks rendered pixels and runs the [five-point protocol](browser/timing-protocol-v3.json). The [full sweep](browser/timing-protocol-v5.json) randomizes 161 coefficients from −2 through 2 in each of 25 rounds. Each block averages 20 frames including synchronous readback. The measurements cover an application-owned WebGL canvas. They include synchronization and do not isolate GPU time.

[Chrome](../results/timing-sweep-chrome.json), [Firefox](../results/timing-sweep-firefox.json) and [WebKit](../results/timing-sweep-webkit.json) records include raw samples and renderer information. The [earlier diagnostics](https://github.com/ln-one/opacity-is-not-just-opacity/tree/5334792e2029b15d85a83e57d214b01c63f89829/experiments/formal-evaluation/results/diagnostics) retain inconclusive finish-only measurements.
