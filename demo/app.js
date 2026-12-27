import { composite, contrast, decode, encode, luminance, rawChannel } from "../src/composite.mjs";

const examples = {
  paper: { colors: ["#f05b50", "#eeeeee", "#181818"], alpha: 1.1 },
  reverse: { colors: ["#e56b4f", "#b08a96", "#beaa80"], alpha: -1 },
  loss: { colors: ["#0000cf", "#ffff00", "#171722"], alpha: 1.4 },
};
const source = document.querySelector("#source");
const alpha = document.querySelector("#alpha");
const options = document.querySelectorAll("[data-example]");
const panels = [0, 1].map((index) => {
  const panel = document.querySelector("#panel").content.firstElementChild.cloneNode(true);
  panel.setAttribute("aria-label", "Comparison " + (index + 1));
  const background = panel.querySelector("input");
  background.setAttribute("aria-label", "Background " + (index + 1));
  for (const figure of panel.querySelectorAll("figure")) {
    figure.prepend(document.querySelector("#mark").content.cloneNode(true));
  }
  const shapes = panel.querySelectorAll("svg");
  document.querySelector("#canvases").append(panel);
  return { panel, background, shapes, ratios: panel.querySelectorAll("b") };
});

const method = document.querySelector("#method");
const probe = document.querySelector("#probe");
const tracks = document.querySelectorAll(".track");
const min = Number(alpha.min);
const max = Number(alpha.max);
const steps = Math.round((max - min) / Number(alpha.step));
probe.min = alpha.min;
probe.max = alpha.max;
probe.step = alpha.step;
probe.oninput = () => {
  alpha.value = probe.value;
};
method.ontoggle = render;

function drawScales(ink, a) {
  probe.value = a;
  document.querySelector("#probe-value").textContent = "α = " + a.toFixed(2);
  method.style.setProperty("--position", (100 * (a - min)) / (max - min) + "%");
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
  const input = panels[index].background;
  const dot = document.createElement("span");
  dot.className = "swatch";
  dot.style.backgroundColor = input.value;
  dot.title = input.value.toUpperCase();
  dot.setAttribute("role", "img");
  dot.setAttribute("aria-label", input.getAttribute("aria-label") + ", " + dot.title);
  return dot;
}

function renderPanel({ panel, background, shapes, ratios }, ink, a) {
  const canvas = decode(background.value);
  panel.style.background = background.value;
  panel.style.color =
    contrast([0, 0, 0], canvas) > contrast([1, 1, 1], canvas) ? "#000000" : "#ffffff";
  panel.querySelector(".factor").textContent = "Adjusted · α = " + a.toFixed(2);
  const output = composite(ink, canvas, a);
  const values = [ink, output].map((color, i) => {
    shapes[i].querySelectorAll("path").forEach((path, j) => {
      let fill = color;
      if (j !== 0) {
        const original = decode(path.getAttribute("fill"));
        fill = i === 0 ? original : composite(original, canvas, a);
      }
      path.style.fill = "rgb(" + encode(fill).join(",") + ")";
    });
    const ratio = contrast(color, canvas);
    ratios[i].textContent = ratio.toFixed(2) + ":1";
    return ratio;
  });
  const delta = values[1] - values[0];
  const change = luminance(output) - luminance(ink);
  const light = Math.abs(change) < 1e-10 ? "unchanged" : change > 0 ? "lighter" : "darker";
  return {
    light,
    before: values[0],
    after: values[1],
    trend: Math.abs(delta) < 1e-10 ? "stays the same" : delta > 0 ? "rises" : "falls",
  };
}

function render() {
  const a = Number(alpha.value);
  const ink = decode(source.value);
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
  document.querySelector("#value").value = "α " + a.toFixed(2);
  const colors = [source, ...panels.map((p) => p.background)];
  for (const input of colors) input.nextElementSibling.textContent = input.value.toUpperCase();
  for (const button of options) {
    const match = colors.every(
      (input, i) => examples[button.dataset.example].colors[i] === input.value,
    );
    button.setAttribute("aria-pressed", String(match));
  }
  const changes = panels.map((panel) => renderPanel(panel, ink, a));
  describe(changes, a);
}

function describe(changes, a) {
  const [first, second] = changes;
  if (a > 1 && first.light !== second.light) {
    document
      .querySelector("#direction")
      .replaceChildren(
        "At α = " + a.toFixed(2) + ", the body is " + first.light + " on\u00a0",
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
    note.textContent = "Body contrast crosses 3∶1 on both backgrounds.";
  } else if (crossings.length === 1 && first.trend === second.trend) {
    const item = crossings[0];
    note.textContent =
      "Body contrast passes 3∶1 on the " + (item === first ? "first" : "second") + " background.";
  } else if (first.trend !== second.trend) {
    note.replaceChildren(
      "Body contrast " + first.trend + " on\u00a0",
      swatch(0),
      " and " + second.trend + " on\u00a0",
      swatch(1),
      ".",
    );
  } else {
    note.textContent = "Body contrast " + first.trend + " on both backgrounds.";
  }
}

function select(name) {
  [source.value, panels[0].background.value, panels[1].background.value] = examples[name].colors;
  alpha.value = examples[name].alpha;
  render();
}
for (const option of options) option.onclick = () => select(option.dataset.example);
for (const tick of document.querySelectorAll("[data-alpha]")) {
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
