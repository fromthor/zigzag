export type ImageAnalysis = {
  /** Fill colour for the space around the photo, as #rrggbb. */
  background: string;
  /** True when the photo's edges are one flat colour (screenshots, product shots on white, etc.). */
  seamless: boolean;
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
    return { background: hex(r / count, g / count, b / count), seamless: true };
  }

  // 2. Otherwise use the dominant colour of the whole photo, toned to sit quietly behind it.
  const all = histogram(px, () => true, 3, true);
  const { r, g, b, count } = all.best;
  const tone = 0.85;
  return { background: hex((r / count) * tone, (g / count) * tone, (b / count) * tone), seamless: false };
}
