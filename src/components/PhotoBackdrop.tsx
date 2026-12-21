import { Image, StyleSheet } from 'react-native';
import { usePhoto } from '../PhotoContext';

/**
 * Once a photo is chosen, a heavily blurred copy of it fills the screen behind the
 * see-through header, preview area, style bar and tab bar, covering the app's default
 * gradient. Until then the gradient shows.
 */
export function PhotoBackdrop() {
  const { photo } = usePhoto();
  if (!photo) return null;
  return (
    <Image
      source={{ uri: photo.backdropUri ?? photo.uri }}
      resizeMode="cover"
      fadeDuration={0}
      // The backdrop copy is tiny, so a small radius already blurs it heavily.
      blurRadius={photo.backdropUri ? 4 : 40}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
