import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/** Logical screen size of a 6.1" iPhone, in points. */
export const SCREEN_W = 393;
export const SCREEN_H = 852;
const SCREEN_RADIUS = 55;

type Props = {
  /** Space available for the whole device, in points. */
  maxWidth: number;
  maxHeight: number;
  /** Status bar text colour. */
  statusBar?: 'dark' | 'light';
  screenColor?: string;
  children: ReactNode;
};

/** Size the phone screen takes up when fitted into the given space, in points. */
export function frameSize(maxWidth: number, maxHeight: number) {
  const scale = Math.min(maxWidth / SCREEN_W, maxHeight / SCREEN_H, 1);
  return { scale, width: SCREEN_W * scale, height: SCREEN_H * scale };
}

/**
 * Draws a generic phone screen (no bezel) at its real point size and scales it down to fit,
 * so the previews inside can be laid out in true device points.
 */
export function PhoneFrame({ maxWidth, maxHeight, statusBar = 'dark', screenColor = '#fff', children }: Props) {
  const { scale, width, height } = frameSize(maxWidth, maxHeight);
  const fg = statusBar === 'dark' ? '#000' : '#fff';

  return (
    <View style={{ width, height }}>
      <View
        style={[
          styles.screen,
          {
            backgroundColor: screenColor,
            left: (width - SCREEN_W) / 2,
            top: (height - SCREEN_H) / 2,
            transform: [{ scale }],
          },
        ]}
      >
        {children}
        {/* Status bar */}
        <View style={styles.statusBar} pointerEvents="none">
          <Text style={[styles.time, { color: fg }]}>9:41</Text>
          <View style={styles.statusIcons}>
            <Ionicons name="cellular" size={17} color={fg} />
            <Ionicons name="wifi" size={17} color={fg} />
            <Ionicons name="battery-full" size={26} color={fg} />
          </View>
        </View>
        <View style={styles.island} pointerEvents="none" />
        <View style={[styles.homeIndicator, { backgroundColor: fg }]} pointerEvents="none" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({  screen: {
    position: 'absolute',
    width: SCREEN_W,
    height: SCREEN_H,
    borderRadius: SCREEN_RADIUS,
    overflow: 'hidden',
  },
  statusBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 36,
    paddingTop: 4,
  },
  time: { fontSize: 17, fontWeight: '600', width: 54, textAlign: 'center' },
  statusIcons: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  island: {
    position: 'absolute',
    top: 11,
    alignSelf: 'center',
    width: 124,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#000',
  },
  homeIndicator: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    width: 140,
    height: 5,
    borderRadius: 3,
    opacity: 0.9,
  },
});
