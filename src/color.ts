import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { toByteArray } from 'base64-js';
import { decode } from 'jpeg-js';
import { analyzePixels, type ImageAnalysis, type Pixels } from './palette';

export type { ImageAnalysis } from './palette';

const SAMPLE = 48;

async function loadThumbnail(uri: string): Promise<Pixels> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width: SAMPLE, height: SAMPLE });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ base64: true, format: SaveFormat.JPEG, compress: 1 });
  const decoded = decode(toByteArray(result.base64 ?? ''), { useTArray: true, formatAsRGBA: true });
  return { data: decoded.data as Uint8Array, width: decoded.width, height: decoded.height };
}

export async function analyzeImage(uri: string): Promise<ImageAnalysis> {
  return analyzePixels(await loadThumbnail(uri));
}

/** Saves a copy of the image scaled to `width` pixels wide (aspect kept) and returns its uri. */
export async function resizedCopy(uri: string, width: number): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.9 });
  return result.uri;
}