import { type ComponentProps, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { StatusBar } from 'expo-status-bar';

import { PLATFORMS, type Platform } from '@/formats';
import { PhotoBackdrop } from '@/components/PhotoBackdrop';
import { PhotoProvider } from '@/PhotoContext';

/**
 * Android (and web): Expo Router tabs, one per platform, in a flat bar under a divider line.
 * iOS uses the system tab bar instead, see _layout.ios.tsx.
 */
export default function RootLayout() {
  return (
    <PhotoProvider>
      <TabsLayout />
    </PhotoProvider>
  );
}

function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <>
      <StatusBar style="dark" />
      <Tabs style={styles.root}>
        <PhotoBackdrop />
        <TabSlot />
        <TabList style={[styles.bar, { paddingBottom: insets.bottom + 4 }]}>
          {PLATFORMS.map((p) => (
            <TabTrigger
              key={p.id}
              name={p.id === 'instagram' ? '(instagram)' : p.id}
              href={p.id === 'instagram' ? '/' : `/${p.id}`}
              asChild
            >
              <PlatformTab platform={p} />
            </TabTrigger>
          ))}
        </TabList>
      </Tabs>
    </>
  );
}

function PlatformTab({
  platform,
  isFocused,
  ref,
  ...props
}: TabTriggerSlotProps & { platform: Platform; ref?: Ref<View> } & Omit<ComponentProps<typeof Pressable>, 'children'>) {
  return (
    <Pressable
      ref={ref}
      {...props}
      style={styles.tab}
      android_ripple={{ color: '#00000014', borderless: true, radius: 28 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={platform.label}
    >
      <Ionicons name={platform.icon} size={26} color={isFocused ? platform.color : '#000'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The app icon's cyan-to-blue, showing through every see-through bar above it until a photo is chosen.
  root: { flex: 1, backgroundImage: 'linear-gradient(160deg, #C4F8FF 0%, #C9E2FF 100%)' },
  bar: {
    flexDirection: 'row',
    paddingTop: 6,
    paddingHorizontal: 28,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#c4c6cc',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 52 },
});
