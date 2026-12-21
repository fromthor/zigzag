import { StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { usePhoto } from '@/PhotoContext';
import { titleColor } from '@/palette';

/** Colours from the app icon's Z, used until a photo is chosen. */
const ICON_BLUE = '#3AA8F5';
const ICON_CYAN_GLOW = 'rgba(79, 232, 255, 0.55)';

function Title() {
  const { analysis } = usePhoto();
  // With a photo, the title takes a bright version of the photo's most vivid colour.
  const color = analysis ? titleColor(analysis.accent) : ICON_BLUE;
  const glow = analysis ? `${color}66` : ICON_CYAN_GLOW;
  return (
    <Text
      accessibilityRole="header"
      style={{
        fontSize: 28,
        fontWeight: '900',
        fontStyle: 'italic',
        letterSpacing: -0.5,
        color,
        textShadowColor: glow,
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
  return (
    <Stack
      screenOptions={{
        title: 'Zigzag',
        // The native title can't be italic, so the header shows this element in its title slot.
        headerTitle: () => <Title />,
        headerTitleAlign: 'center',
        // The header floats over the screen so the app's gradient background shows through it,
        // under a slightly see-through white.
        headerTransparent: true,
        headerBackground: () => <View style={[StyleSheet.absoluteFill, styles.background]} />,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: 'transparent' },
      }}
    />
  );
}

const styles = StyleSheet.create({
  background: { backgroundColor: 'rgba(255,255,255,0.95)' },
});
