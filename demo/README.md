# Interactive figure

[Open the demo](https://crabnon.org/research/opacity-is-not-just-opacity/) or run `python3 -m http.server 8771 --bind 127.0.0.1` from the repository root and open [localhost](http://127.0.0.1:8771/demo/).

Choose an example and drag Alpha. Each background shows the original on the left and the result on the right. Both share the same palette and α.

| Example | α | What to look for |
| --- | ---: | --- |
| Light & dark | 1.1 | One color shifts in opposite directions. |
| Reverse | −1 | Flip the sign to recover the source. |
| Contrast loss | 1.4 | Blue loses contrast on yellow. |

The figure uses [the reference calculation](../src/composite.mjs). Ratios compare the opaque body with its background after clipping in linear RGB and before display rounding. The picker rounds the [stress grid](../results/stress.json) blue from 13/16 to 207/255.

The slider covers [−2.5, 2.5]. The [paper](../paper/markdown/manuscript.en.md) measures contrast on [0, 2] and browser timing on [−2, 2].

The website imports the contents of `main`, the stylesheet and the script with its local calculation. It supplies navigation, lighting and credits.

## Edit the article

Edit [index.mdx](index.mdx) and any local JSX in `components/`. Keep interactions in `app.js` and styles in `style.css`. React renders static markup at build time.

From the Crab Canon website checkout, use Node 24 and run `npm ci` and `npm ci --prefix articles` once. Replace the path below with this repository's path. Build only reviewed sources.

```sh
npm run article -- ../project-name --preview
```

After edits, rebuild in another terminal with `npm run article -- ../project-name`. Verify with `npm run article -- ../project-name --check`. Commit the updated `index.html` with the source.
