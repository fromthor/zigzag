import type { ImageAnalysis } from './color';

export type PlatformId = 'instagram' | 'facebook' | 'x' | 'tiktok' | 'linkedin';

/**
 * Which simple layout a format is previewed in. These are generic shapes, not copies of
 * each app, so they stay recognisable when the apps restyle.
 * - feed: name row, full-width image, caption below
 * - feed-text-first: name row and caption above a full-width image
 * - timeline: avatar beside the text, image as a rounded card
 * - story: full-screen image with a progress bar and reply field
 * - fullscreen: full-screen image with a column of actions on the side
 */
export type PreviewKind = 'feed' | 'feed-text-first' | 'timeline' | 'story' | 'fullscreen';

export type FormatSpec = {
  id: string;
  label: string;
  /** One-word name shown in the style bar. */
  short: 'SQUARE' | 'TALL' | 'WIDE' | 'STORY' | 'FULL';
  /** Exact aspect ratio of the exported image (width / height). */
  ratio: number;
  /** Output width in pixels. */
  width: number;
  preview: PreviewKind;
};

export type Platform = {
  id: PlatformId;
  label: string;
  icon: 'logo-instagram' | 'logo-facebook' | 'logo-x' | 'logo-tiktok' | 'logo-linkedin';
  color: string;
  formats: FormatSpec[];
};

/**
 * Every format has one fixed aspect ratio. A photo that already matches goes edge to edge;
 * anything else is placed on a fill taken from the photo's dominant colour.
 */
export const PLATFORMS: Platform[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    icon: 'logo-instagram',
    color: '#E1306C',
    formats: [
      { id: 'ig-square', label: 'Square post', short: 'SQUARE', ratio: 1, width: 1080, preview: 'feed' },
      { id: 'ig-portrait', label: 'Portrait post', short: 'TALL', ratio: 4 / 5, width: 1080, preview: 'feed' },
      { id: 'ig-landscape', label: 'Landscape post', short: 'WIDE', ratio: 1.91, width: 1080, preview: 'feed' },
      { id: 'ig-story', label: 'Story', short: 'STORY', ratio: 9 / 16, width: 1080, preview: 'story' },
    ],
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: 'logo-facebook',
    color: '#1877F2',
    formats: [
      { id: 'fb-square', label: 'Square post', short: 'SQUARE', ratio: 1, width: 1080, preview: 'feed-text-first' },
      { id: 'fb-portrait', label: 'Portrait post', short: 'TALL', ratio: 4 / 5, width: 1080, preview: 'feed-text-first' },
      { id: 'fb-landscape', label: 'Landscape post', short: 'WIDE', ratio: 1.91, width: 1200, preview: 'feed-text-first' },
      { id: 'fb-story', label: 'Story', short: 'STORY', ratio: 9 / 16, width: 1080, preview: 'story' },
    ],
  },
  {
    id: 'x',
    label: 'X',
    icon: 'logo-x',
    color: '#0F1419',
    formats: [
      { id: 'x-square', label: 'Square post', short: 'SQUARE', ratio: 1, width: 1200, preview: 'timeline' },
      { id: 'x-portrait', label: 'Portrait post', short: 'TALL', ratio: 3 / 4, width: 1200, preview: 'timeline' },
      { id: 'x-landscape', label: 'Landscape post', short: 'WIDE', ratio: 16 / 9, width: 1600, preview: 'timeline' },
    ],
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: 'logo-tiktok',
    color: '#111111',
    formats: [{ id: 'tt-photo', label: 'Photo post', short: 'FULL', ratio: 9 / 16, width: 1080, preview: 'fullscreen' }],
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'logo-linkedin',
    color: '#0A66C2',
    formats: [
      { id: 'li-square', label: 'Square post', short: 'SQUARE', ratio: 1, width: 1200, preview: 'feed-text-first' },
      { id: 'li-portrait', label: 'Portrait post', short: 'TALL', ratio: 4 / 5, width: 1080, preview: 'feed-text-first' },
      { id: 'li-landscape', label: 'Landscape post', short: 'WIDE', ratio: 1.91, width: 1200, preview: 'feed-text-first' },
    ],
  },
];

export function formatById(id: string): { platform: Platform; format: FormatSpec } {
  for (const platform of PLATFORMS) {
    const format = platform.formats.find((f) => f.id === id);
    if (format) return { platform, format };
  }
  throw new Error(`Unknown format: ${id}`);
}

export type Photo = {
  /** The original, used for export. */
  uri: string;
  width: number;
  height: number;
  /** Smaller copies for on-screen use, so they appear without a slow full-size decode. */
  previewUri?: string;
  backdropUri?: string;
};

export type Layout = {
  /** Output canvas in pixels. */
  canvasWidth: number;
  canvasHeight: number;
  /**
   * Where the photo sits, as fractions of the canvas. Values outside 0–1 mean the photo
   * runs past the canvas edge and is cropped there.
   */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Corner radius as a fraction of canvas width. */
  radius: number;
  background: string;
};

/** Full-screen formats (stories, TikTok) keep the whole width of the photo. */
function isFullScreen(spec: FormatSpec) {
  return spec.preview === 'story' || spec.preview === 'fullscreen';
}

/**
 * Posts: the photo fills the frame and is cropped around its centre.
 * Full-screen formats: the photo fills the width, and the dominant colour fills the space
 * above and below. A photo taller than the screen is cropped top and bottom instead.
 */
export function computeLayout(photo: Photo, spec: FormatSpec, analysis: ImageAnalysis | null): Layout {
  const canvasWidth = spec.width;
  const canvasHeight = Math.round(canvasWidth / spec.ratio);
  const background = analysis?.background ?? '#000000';

  const scale = isFullScreen(spec)
    ? canvasWidth / photo.width
    : Math.max(canvasWidth / photo.width, canvasHeight / photo.height);
  const pw = photo.width * scale;
  const ph = photo.height * scale;

  return {
    canvasWidth,
    canvasHeight,
    x: (canvasWidth - pw) / 2 / canvasWidth,
    y: (canvasHeight - ph) / 2 / canvasHeight,
    w: pw / canvasWidth,
    h: ph / canvasHeight,
    radius: 0,
    background,
  };
}