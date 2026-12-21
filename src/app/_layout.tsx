import { type ComponentProps, type Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PhotoBackdrop } from '@/components/PhotoBackdrop';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { StatusBar } from 'expo-status-bar';

import { PLATFORMS, type Platform } from '@/formats';
import { PhotoProvider, usePhoto } from '@/PhotoContext';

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
  const { photo } = usePhoto();
  return (
    <>
      <StatusBar style="dark" />
      <Tabs style={styles.root}>
        <PhotoBackdrop />
        <TabSlot />
        <TabList style={[styles.bar, photo && styles.barClear, { paddingBottom: insets.bottom + 4 }]}>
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
  root: { flex: 1, backgroundColor: '#d9dbe0' },
  bar: {
    flexDirection: 'row',
    paddingTop: 6,
    paddingHorizontal: 28,
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#c4c6cc',
  },
  // With a photo, the blurred photo behind shows through.
  barClear: { backgroundColor: 'rgba(255,255,255,0.78)' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 52 },
});
