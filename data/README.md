# Inputs

The [numerical protocol](../experiments/protocol.json) generates the color grids deterministically. No dataset download is needed.

The [Lucide manifest](icons/manifest.json) records the npm tarball, its SHA-256 digest and the checksums of the 300 bundled SVGs. To recover the corpus, download the listed archive, verify the digest, then extract the named files from `package/icons/`. The original selection ranked paths by SHA-256 before rendering. Keep the [icon license](icons/LICENSE) with the files.

The [palette metadata](upstream.json) lists the seven Tol Vibrant colors and the versioned source. See the [palette license](UPSTREAM-LICENSE.txt).
