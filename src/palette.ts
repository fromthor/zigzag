export type ImageAnalysis = {
  /** Fill colour for the space around the photo, as #rrggbb. */
  background: string;
  /** True when the photo's edges are one flat colour (screenshots, product shots on white, etc.). */
  seamless: boolean;
  /** The photo's most vivid colour that covers a fair part of it, as #rrggbb, for accents like the title. */
  accent: string;
};

export type Pixels = { data: Uint8Array; width: number; height: number };

type Bucket = { count: number; r: number; g: number; b: number; weight: number };

function histogram(px: Pixels, pick: (x: number, y: number) => boolean, bits: number, weighted: boolean) {
  const shift = 8 - bits;
  const buckets = new Map<number, Bucket>();
  let total = 0;
  for (let y = 0; y < px.height; y++) {
    for (let x = 0; x < px.width; x++) {
      if (!pick(x, y)) continue;
      const i = (y * px.width + x) * 4;
      const r = px.data[i];
      const g = px.data[i + 1];
      const b = px.data[i + 2];
      const key = ((r >> shift) << (bits * 2)) | ((g >> shift) << bits) | (b >> shift);
      // Favour colourful pixels a little for busy photos so the fill isn't always muddy grey.
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const w = weighted ? 1 + sat * 1.5 : 1;
      const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0, weight: 0 };
      bucket.count++;
      bucket.weight += w;
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      buckets.set(key, bucket);
      total++;
    }
  }
  let best: Bucket | null = null;
  for (const bucket of buckets.values()) {
    if (!best || bucket.weight > best.weight) best = bucket;
  }
  return { best: best!, total };
}

const snap = (v: number) => (v >= 250 ? 255 : v <= 5 ? 0 : Math.round(v));
const hex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => snap(v).toString(16).padStart(2, '0')).join('');

export function luminance(color: string) {
  const n = parseInt(color.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** Picks a fill colour from a small RGBA thumbnail. Pure, so it can be unit-tested. */
export function analyzePixels(px: Pixels): ImageAnalysis {
  const ring = 2;

  // 1. Look at the outer edge. If most of it is one colour, extend that colour.
  const onEdge = (x: number, y: number) =>
    x < ring || y < ring || x >= px.width - ring || y >= px.height - ring;
  const edge = histogram(px, onEdge, 4, false);
  const edgeShare = edge.best.count / edge.total;
  if (edgeShare >= 0.6) {
    const { r, g, b, count } = edge.best;
    return { background: hex(r / count, g / count, b / count), seamless: true, accent: vivid(px) };
  }

  // 2. Otherwise use the dominant colour of the whole photo, toned to sit quietly behind it.
  const all = histogram(px, () => true, 3, true);
  const { r, g, b, count } = all.best;
  const tone = 0.85;
  const background = hex((r / count) * tone, (g / count) * tone, (b / count) * tone);
  return { background, seamless: false, accent: vivid(px, background) };
}

/**
 * The most vivid colour group in the photo: colourful, not too dark, and covering at least a
 * little of it, so one stray pixel doesn't win. Falls back to `fallback` for grey photos.
 */
function vivid(px: Pixels, fallback = '#000000'): string {
  const groups = new Map<number, { count: number; r: number; g: number; b: number }>();
  const total = px.width * px.height;
  for (let i = 0; i < total * 4; i += 4) {
    const r = px.data[i];
    const g = px.data[i + 1];
    const b = px.data[i + 2];
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const group = groups.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    group.count++;
    group.r += r;
    group.g += g;
    group.b += b;
    groups.set(key, group);
  }
  let best = '';
  let bestScore = 0;
  for (const { count, r, g, b } of groups.values()) {
    if (count / total < 0.01) continue;
    const [ar, ag, ab] = [r / count, g / count, b / count];
    const max = Math.max(ar, ag, ab);
    const sat = max === 0 ? 0 : (max - Math.min(ar, ag, ab)) / max;
    const value = max / 255;
    if (sat < 0.3 || value < 0.35) continue;
    const score = sat * sat * value * Math.sqrt(count / total);
    if (score > bestScore) {
      bestScore = score;
      best = hex(ar, ag, ab);
    }
  }
  return best || fallback;
}

/**
 * A bright version of `hex` for the title: the same hue, with lightness kept in a mid band so it
 * is never murky dark nor washed out on the white header, and colourful photos stay colourful.
 */
export function titleColor(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const d = max - min;
  if (d > 0) {
    const l = (max + min) / 2;
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  // Grey photos stay grey; colourful ones get a lively saturation.
  const sat = s < 0.1 ? s : Math.max(s, 0.85);
  const light = Math.min(Math.max((max + min) / 2, 0.66), 0.72);
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = light - c / 2;
  const [r1, g1, b1] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${to(r1)}${to(g1)}${to(b1)}`;
}