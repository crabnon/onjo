# Numerical replay

The public baseline is [5334792](https://github.com/ln-one/opacity-is-not-just-opacity/tree/5334792e2029b15d85a83e57d214b01c63f89829).
The replay used the original numerical code and the fixed [protocol](../experiments/protocol.json) in an empty directory on macOS arm64 with Python 3.12.13 and NumPy 2.3.5. The original run recorded Python 3.12.14. Both used chunks of 65,536. The grids are deterministic.

[Recorded hashes](source-hashes.json) identify the scripts used for the archived measurements. Formatting changes alter file hashes. For a new run, `--replay` verifies the current [evaluator](../experiments/numerical.py) against the fresh output. Both runs must use the same protocol.

## Fresh run

From the repository root with Python 3.12, run both grids in an empty directory so the evaluator cannot resume saved results.

```sh
run=$(mktemp -d)
cp experiments/numerical.py experiments/protocol.json "$run/"
python3 -m venv "$run/venv"
"$run/venv/bin/python" -m pip install numpy==2.3.5
"$run/venv/bin/python" "$run/numerical.py" --suite verify
"$run/venv/bin/python" "$run/numerical.py" --suite full
"$run/venv/bin/python" "$run/numerical.py" --suite stress
python3 scripts/check_results.py --replay "$run/results"
```

The `--replay` check compares integer counts for all seven methods. To repeat the stricter comparison used here, compare each JSON results object with its counterpart in [the archive](./), excluding the enclosing runtime metadata.

- Verification passed all 7,189 oracle cases, endpoints and chunk invariance.
- All seven methods matched the archived results on each of 16 fixed backgrounds, including histograms and worst cases.
- All seven methods matched on the stress grid.

This check covers the numerical grids only. The coefficient sweep, pair experiments and browser timings were not rerun. The negative coefficients in the interactive figure are outside this replay.

## Signed timing sweep

The [v5 protocol](../experiments/browser/timing-protocol-v5.json) covers 161 coefficients in [−2, 2]. Each browser recorded 4,025 blocks of 20 frames, giving 241,500 frames across three browsers. The [plot data](timing-sweep-source.csv) report medians and linearly interpolated 10th and 90th percentiles of the block means. The earlier [nonnegative timing run](https://github.com/ln-one/opacity-is-not-just-opacity/tree/5334792e2029b15d85a83e57d214b01c63f89829/experiments/formal-evaluation/results) used a different domain. These timing samples are separate from the numerical grids.
