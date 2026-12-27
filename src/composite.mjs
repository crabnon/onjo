// Decode a six-digit sRGB hex color to three linear-light components.
export function decode(hex) {
  return [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

// One expression covers contraction, expansion and reversal.
export function rawChannel(source, background, alpha) {
  return background + alpha * (source - background);
}

// Clip in linear light. Keep this precision for the contrast calculation.
export function composite(source, background, alpha) {
  return source.map((s, i) => {
    const raw = rawChannel(s, background[i], alpha);
    return Math.max(0, Math.min(1, raw));
  });
}

export function encode(color) {
  return color.map((c) => {
    const encoded = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(255 * encoded);
  });
}

export function luminance([r, g, b]) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(color, background) {
  const a = luminance(color);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
