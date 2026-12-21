import { useCallback, useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';

/**
 * Calls `onImage` with a local file URI whenever another app (Photos, Files, a browser…)
 * shares an image with Zigzag.
 *
 * Receiving shares needs the native share extension / intent filter from the
 * `expo-sharing` config plugin, so it only works in a development or store build.
 * In Expo Go this hook quietly does nothing.
 */
export function useIncomingImage(onImage: (uri: string) => void) {
  const supported =
    Platform.OS !== 'web' &&
    (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient || Constants.appOwnership !== 'expo');

  const check = useCallback(async () => {
    if (!supported) return;
    try {
      if (Sharing.getSharedPayloads().length === 0) return;
      const resolved = await Sharing.getResolvedSharedPayloadsAsync();
      const image = resolved.find((p) => p.contentType === 'image' && p.contentUri);
      if (image?.contentUri) {
        // expo-sharing deletes its cached copy when cleared, so keep our own.
        const source = new File(image.contentUri);
        const ext = source.extension || '.jpg';
        const copy = new File(Paths.cache, `shared-${Date.now()}${ext}`);
        source.copy(copy);
        onImage(copy.uri);
      }
      Sharing.clearSharedPayloads();
    } catch (e) {
      console.warn('Could not read shared image', e);
    }
  }, [onImage, supported]);

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, [check]);
}
