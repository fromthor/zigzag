import { Image, StyleSheet } from 'react-native';
import { usePhoto } from '../PhotoContext';

/**
 * A heavily blurred copy of the chosen photo, filling the screen behind the gray area,
 * style bar and tab bar. Their see-through tints then pick up a hint of the photo's colours.
 */
export function PhotoBackdrop() {
  const { photo } = usePhoto();
  if (!photo) return null;
  return (
    <Image
      source={{ uri: photo.uri }}
      resizeMode="cover"
      blurRadius={40}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
