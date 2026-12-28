import { composite, contrast, decode, encode, luminance, rawChannel } from "../src/composite.mjs";

const examples = {
  paper: { colors: ["#f05b50", "#eeeeee", "#181818"], alpha: 1.1 },
  reverse: { colors: ["#e56b4f", "#b08a96", "#beaa80"], alpha: -1 },
  loss: { colors: ["#0000cf", "#ffff00", "#171722"], alpha: 1.4 },
};
const colors = Array.from(document.querySelectorAll('input[type="color"]'));
const [source, ...backgrounds] = colors;
const alpha = document.querySelector("#alpha");
const options = document.querySelectorAll("[data-example]");
const mark = document.querySelector("#mark").content;
const [, ...accents] = Array.from(mark.querySelectorAll("path"), (path) =>
  decode(path.getAttribute("fill")),
);
const panels = backgrounds.map((background, index) => {
  const panel = document.querySelector("#panel").content.firstElementChild.cloneNode(true);
  const label = "Background " + (index + 1);
  panel.setAttribute("aria-label", label);
  const figures = Array.from(panel.querySelectorAll("figure"), (figure) => {
    figure.prepend(mark.cloneNode(true));
    return { paths: figure.querySelectorAll("path"), ratio: figure.querySelector("b") };
  });
  document.querySelector("#canvases").append(panel);
  return {
    background,
    label,
    figures,
    pair: panel.querySelector(".pair"),
    factor: panel.querySelector(".factor"),
  };
});

const method = document.querySelector("#method");
const probe = document.querySelector("#probe");
const tracks = document.querySelectorAll(".track");
const min = Number(alpha.min);
const max = Number(alpha.max);
const position = (value) => (100 * (value - min)) / (max - min) + "%";
const steps = Math.round((max - min) / Number(alpha.step));
probe.min = alpha.min;
probe.max = alpha.max;
probe.step = alpha.step;
probe.oninput = () => {
  alpha.value = probe.value;
};
method.ontoggle = render;

function drawScales(ink, a) {
  document.querySelector("#probe-value").textContent = "α = " + a.toFixed(2);
  method.style.setProperty("--position", position(a));
  panels.forEach(({ background }, i) => {
    const bg = decode(background.value);
    const track = tracks[i];
    const key = source.value + background.value;
    if (key !== track.dataset.colors) {
      const stops = Array.from({ length: steps + 1 }, (_, step) => {
        const rgb = encode(composite(ink, bg, min + ((max - min) * step) / steps));
        return "rgb(" + rgb.join(",") + ")";
      });
      track.style.backgroundImage = "linear-gradient(to right," + stops.join(",") + ")";
      track.dataset.colors = key;
    }
    const clipped = ["R", "G", "B"].filter((_, j) => {
      const raw = rawChannel(ink[j], bg[j], a);
      return raw < -1e-12 || raw > 1 + 1e-12;
    });
    track.firstElementChild.textContent =
      background.value.toUpperCase() +
      " · " +
      (clipped.length ? clipped.join(", ") + " clipped" : "No clipping");
  });
}

function swatch(index) {
  const { background, label } = panels[index];
  const dot = document.createElement("span");
  dot.className = "swatch";
  dot.style.backgroundColor = background.value;
  dot.title = background.value.toUpperCase();
  dot.setAttribute("role", "img");
  dot.setAttribute("aria-label", label + ", " + dot.title);
  return dot;
}

function renderPanel({ background, pair, factor, figures }, original, a) {
  const canvas = decode(background.value);
  pair.style.background = background.value;
  pair.style.color =
    contrast([0, 0, 0], canvas) > contrast([1, 1, 1], canvas) ? "#000000" : "#ffffff";
  factor.textContent = "Adjusted · α = " + a.toFixed(2);
  const adjusted = original.map((color) => composite(color, canvas, a));
  const [before, after] = [original, adjusted].map((palette, i) => {
    const { paths, ratio } = figures[i];
    paths.forEach((path, j) => {
      path.style.fill = "rgb(" + encode(palette[j]).join(",") + ")";
    });
    const value = contrast(palette[0], canvas);
    ratio.textContent = value.toFixed(2) + ":1";
    return value;
  });
  const delta = after - before;
  const change = luminance(adjusted[0]) - luminance(original[0]);
  const light = Math.abs(change) < 1e-10 ? "unchanged" : change > 0 ? "lighter" : "darker";
  return {
    light,
    before,
    after,
    trend: Math.abs(delta) < 1e-10 ? "stays the same" : delta > 0 ? "rises" : "falls",
  };
}

function render() {
  const a = Number(alpha.value);
  const ink = decode(source.value);
  probe.value = a;
  if (method.open) drawScales(ink, a);
  document.querySelector("#flip").disabled = a === 0;
  document.querySelector("#direction").textContent =
    a < 0
      ? "Negative α reverses the color difference before clipping."
      : a === 0
        ? "Try −1 to move in the opposite direction."
        : a < 1
          ? "Each adjusted color lies between its background and the source."
          : a === 1
            ? "Move past one to expand the difference from each background."
            : "The same source moves farther from each background until channels reach their limits.";
  document.querySelector("#value").value = a.toFixed(2);
  for (const input of colors) input.nextElementSibling.textContent = input.value.toUpperCase();
  for (const button of options) {
    const match = colors.every(
      (input, i) => examples[button.dataset.example].colors[i] === input.value,
    );
    button.setAttribute("aria-pressed", String(match));
  }
  const original = [ink, ...accents];
  const changes = panels.map((panel) => renderPanel(panel, original, a));
  describe(changes, a);
}

function describe(changes, a) {
  const [first, second] = changes;
  if (a > 1 && first.light !== second.light) {
    document
      .querySelector("#direction")
      .replaceChildren(
        "The body is " + first.light + " on\u00a0",
        swatch(0),
        " and " + second.light + " on\u00a0",
        swatch(1),
        ".",
      );
  }
  const note = document.querySelector("#note");
  const crossings = changes.filter((item) => item.before < 3 && item.after >= 3);
  if (a === 0) {
    note.textContent = "At zero, both adjusted logos disappear into the background.";
  } else if (a === 1) {
    note.textContent = "At one, the same source colors appear on both backgrounds.";
  } else if (crossings.length === 2) {
    note.textContent = "Contrast crosses 3∶1 on both backgrounds.";
  } else if (crossings.length === 1 && first.trend === second.trend) {
    const item = crossings[0];
    note.textContent = "Contrast passes 3∶1 on background " + (item === first ? "1" : "2") + ".";
  } else if (first.trend !== second.trend) {
    note.replaceChildren(
      "Contrast " + first.trend + " on\u00a0",
      swatch(0),
      " and " + second.trend + " on\u00a0",
      swatch(1),
      ".",
    );
  } else {
    note.textContent = "Contrast " + first.trend + " on both backgrounds.";
  }
}

function select(name) {
  colors.forEach((input, i) => {
    input.value = examples[name].colors[i];
  });
  alpha.value = examples[name].alpha;
  render();
}
for (const option of options) option.onclick = () => select(option.dataset.example);
for (const tick of document.querySelectorAll("[data-alpha]")) {
  tick.style.setProperty("--position", position(Number(tick.dataset.alpha)));
  tick.onclick = () => {
    alpha.value = tick.dataset.alpha;
    render();
  };
}
document.querySelector("#flip").onclick = () => {
  alpha.value = -Number(alpha.value);
  render();
};
let frame;
document.querySelector("main").oninput = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = undefined;
    render();
  });
};
document.querySelector("#reset").onclick = () => select("paper");
document.querySelector('a[href="#method"]')?.addEventListener("click", () => {
  method.open = true;
});
select("paper");
