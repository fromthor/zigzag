import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';

import { PLATFORMS } from '@/formats';
import { PhotoProvider } from '@/PhotoContext';

/** iOS: the system tab bar, one tab per platform. */
export default function RootLayout() {
  return (
    <PhotoProvider>
      <StatusBar style="dark" />
      <NativeTabs iconColor="#000">
        {PLATFORMS.map((p) => (
          <NativeTabs.Trigger
            key={p.id}
            name={p.id === 'instagram' ? '(instagram)' : p.id}
            accessibilityLabel={p.label}
          >
            <NativeTabs.Trigger.Icon
              src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name={p.icon} />}
              selectedColor={p.color}
            />
            <NativeTabs.Trigger.Label hidden>{p.label}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
    </PhotoProvider>
  );
}
