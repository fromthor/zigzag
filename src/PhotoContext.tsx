import { createContext, type ReactNode, use, useCallback, useState } from 'react';
import { Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { analyzeImage, type ImageAnalysis } from './color';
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
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [analysis, setAnalysis] = useState<ImageAnalysis | null>(null);

  const loadPhoto = useCallback(async (uri: string) => {
    try {
      const dims = await getSize(uri);
      setAnalysis(null);
      setPhoto({ uri, ...dims });
      setAnalysis(await analyzeImage(uri));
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
