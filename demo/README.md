# Interactive figure

From the repository root, run `python3 -m http.server 8771 --bind 127.0.0.1` and open [the figure](http://127.0.0.1:8771/demo/). The browser loads [the compositing module](../src/composite.mjs) from the same origin. No build or external assets are required.

Each panel compares a fixed source with the adjusted color on one background. The two panels share the source and α. Select a color circle to edit it. Light & dark starts at α = 1.1, Reverse at −1 and Contrast loss at 1.4. The slider spans −2.5 to 2.5. **Flip sign** preserves the magnitude. Section 3.2 covers signed coefficients. The paper measures browser timing on [−2, 2] and numerical contrast on [0, 2].

- **Light & dark** shows opposite changes in brightness for the same source.
- **Reverse** reflects the source through two midtone backgrounds. Flip the sign to recover the original.
- **Contrast loss** uses blue on yellow, adapted from the [stress grid](../results/stress.json) at α = 1.4. The grid uses an encoded blue component of 13/16. The picker rounds it to 207/255, so the ratios differ slightly from the recorded case.

The displayed ratios use clipped linear RGB before display quantization. The figure reports the body fill only, excluding antialiasing at edges. All three fills use the same coefficient. The artwork uses the original palette with the body opacity normalized to one. The [WebGL benchmark](../experiments/) uses its own pinned icon corpus and execution protocol.

## Website integration

Crab Canon serves the interactive figure at `/research/onjo/`. This repository owns the markup, styles, browser logic and color calculation. The website supplies navigation and its theme. To refresh the page from a sibling checkout, run these commands in the website repository.

```sh
node scripts/import-onjo.mjs ../onjo
node scripts/import-onjo.mjs ../onjo --check
npm run build
```

The standalone demo works without a website checkout. The ONJO checks do not deploy a site.
