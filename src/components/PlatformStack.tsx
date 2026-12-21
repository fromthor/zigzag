import { StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { usePhoto } from '@/PhotoContext';

function Title() {
  return (
    <Text
      accessibilityRole="header"
      style={{
        fontSize: 28,
        fontWeight: '900',
        fontStyle: 'italic',
        letterSpacing: -0.5,
        // Colours from the app icon's Z: its sky blue, slightly deepened to read on white,
        // with the icon's cyan as a soft glow.
        color: '#3AA8F5',
        textShadowColor: 'rgba(79, 232, 255, 0.55)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 8,
      }}
    >
      Zigzag
    </Text>
  );
}

/** Native stack used by every platform tab, so each tab gets a native header. */
export function PlatformStack() {
  const { photo } = usePhoto();
  return (
    <Stack
      screenOptions={{
        title: 'Zigzag',
        // The native title can't be italic, so the header shows this element in its title slot.
        headerTitle: () => <Title />,
        headerTitleAlign: 'center',
        // The header floats over the screen so the blurred photo behind can show through it,
        // under a slightly see-through white. Without a photo it stays plain white.
        headerTransparent: true,
        headerBackground: () => <View style={[StyleSheet.absoluteFill, photo ? styles.clear : styles.white]} />,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
  );
}

const styles = StyleSheet.create({
  white: { backgroundColor: '#fff' },
  clear: { backgroundColor: 'rgba(255,255,255,0.82)' },
});
