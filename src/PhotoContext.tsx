import { createContext, type ReactNode, use, useCallback, useRef, useState } from 'react';
import { Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { analyzeImage, resizedCopy, type ImageAnalysis } from './color';
import type { Photo } from './formats';
import { useIncomingImage } from './useIncomingImage';

type PhotoState = {
  photo: Photo | null;
  analysis: ImageAnalysis | null;
  pickPhoto: () => Promise<void>;
};

const PhotoContext = createContext<PhotoState | null>(null);

function getSize(uri: string) {
  return new Promise<{ width: number; height: number }>((resolve, reject) =>
    Image.getSize(uri, (width, height) => resolve({ width, height }), reject)
  );
}

/** Holds the chosen photo so every platform tab previews the same one. */
export function PhotoProvider({ children }: { children: ReactNode }) {
  // The photo and its colours change in one update, so the preview, background and title
  // all switch at the same moment instead of the colours catching up afterwards.
  const [{ photo, analysis }, setLoaded] = useState<{ photo: Photo | null; analysis: ImageAnalysis | null }>({
    photo: null,
    analysis: null,
  });
  const latest = useRef(0);

  const loadPhoto = useCallback(async (uri: string) => {
    const id = ++latest.current;
    try {
      const dims = await getSize(uri);
      // Everything the screen needs is prepared before anything changes: the colours, a
      // screen-sized copy for the preview and a tiny one for the blurred background (a
      // full-size photo can take seconds to decode and blur on Android).
      const [analysis, previewUri, backdropUri] = await Promise.all([
        analyzeImage(uri),
        resizedCopy(uri, Math.min(dims.width, 1080)),
        resizedCopy(uri, 64),
      ]);
      // Ignore a slower earlier pick that finishes after a newer one.
      if (id === latest.current) setLoaded({ photo: { uri, ...dims, previewUri, backdropUri }, analysis });
    } catch (e) {
      console.warn(e);
      Alert.alert('Could not open that image');
    }
  }, []);

  useIncomingImage(loadPhoto);

  const pickPhoto = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      // Let getSize work out the real size: picker dimensions can ignore EXIF rotation.
      await loadPhoto(result.assets[0].uri);
    }
  }, [loadPhoto]);

  return <PhotoContext value={{ photo, analysis, pickPhoto }}>{children}</PhotoContext>;
}

export function usePhoto() {
  const state = use(PhotoContext);
  if (!state) throw new Error('usePhoto must be used inside PhotoProvider');
  return state;
}
