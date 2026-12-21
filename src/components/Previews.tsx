import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PreviewKind } from '../formats';
import { SCREEN_H, SCREEN_W } from './PhoneFrame';

/** Renders the framed photo (or a placeholder) at the given width in points. */
export type RenderCanvas = (width: number) => ReactNode;

/*
 * Deliberately simple skeleton screens: grey shapes where an app puts its name, buttons and
 * text, and the real image at its real size. No logos, icons or app-specific styling, so they
 * stay recognisable without going out of date when an app changes its look.
 */

const STATUS_H = 54;
const NAV_H = 83;
const LIGHT = '#e4e6ea';
const DARK = 'rgba(255,255,255,0.35)';

export function screenStyleFor(kind: PreviewKind) {
  return kind === 'story' || kind === 'fullscreen'
    ? { statusBar: 'light' as const, screenColor: '#000' }
    : { statusBar: 'dark' as const, screenColor: '#fff' };
}

export function Preview({ kind, renderCanvas }: { kind: PreviewKind; renderCanvas: RenderCanvas }) {
  switch (kind) {
    case 'feed':
      return <FeedPreview renderCanvas={renderCanvas} />;
    case 'feed-text-first':
      return <FeedPreview renderCanvas={renderCanvas} textFirst />;
    case 'timeline':
      return <TimelinePreview renderCanvas={renderCanvas} />;
    case 'story':
      return <StoryPreview renderCanvas={renderCanvas} />;
    case 'fullscreen':
      return <FullscreenPreview renderCanvas={renderCanvas} />;
  }
}

/* ---------- Shapes ---------- */

function Bar({ width, height = 10, color = LIGHT }: { width: number | `${number}%`; height?: number; color?: string }) {
  return <View style={{ width, height, borderRadius: height / 2, backgroundColor: color }} />;
}

function Dot({ size, color = LIGHT }: { size: number; color?: string }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

/** Avatar circle and a name line. */
function NameRow({ color = LIGHT }: { color?: string }) {
  return (
    <View style={styles.nameRow}>
      <Dot size={36} color={color} />
      <Bar width={110} color={color} />
    </View>
  );
}

/** A row of evenly spaced dots standing in for an app's bottom navigation. */
function NavBar({ dark }: { dark?: boolean }) {
  return (
    <View style={[styles.nav, dark && styles.navDark]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Dot key={i} size={24} color={dark ? DARK : LIGHT} />
      ))}
    </View>
  );
}

/* ---------- Layouts ---------- */

function FeedPreview({ renderCanvas, textFirst }: { renderCanvas: RenderCanvas; textFirst?: boolean }) {
  const caption = (
    <View style={styles.caption}>
      <Bar width="85%" />
      <Bar width="55%" />
    </View>
  );
  return (
    <View style={styles.fill}>
      <View style={{ height: STATUS_H }} />
      <View style={styles.topBar}>
        <Bar width={90} height={14} />
      </View>
      <NameRow />
      {textFirst && caption}
      {renderCanvas(SCREEN_W)}
      <View style={styles.actions}>
        {[0, 1, 2].map((i) => (
          <Dot key={i} size={24} />
        ))}
      </View>
      {!textFirst && caption}
      <NavBar />
    </View>
  );
}

function TimelinePreview({ renderCanvas }: { renderCanvas: RenderCanvas }) {
  const gutter = 16 + 40 + 12;
  const mediaW = SCREEN_W - gutter - 16;
  return (
    <View style={styles.fill}>
      <View style={{ height: STATUS_H }} />
      <View style={styles.topBar}>
        <Bar width={90} height={14} />
      </View>
      <View style={styles.post}>
        <Dot size={40} />
        <View style={{ flex: 1, marginLeft: 12, gap: 8 }}>
          <Bar width="50%" />
          <Bar width="80%" />
          <View style={styles.card}>{renderCanvas(mediaW)}</View>
          <View style={[styles.actions, { paddingHorizontal: 0, justifyContent: 'space-between', paddingRight: 24 }]}>
            {[0, 1, 2, 3].map((i) => (
              <Dot key={i} size={18} />
            ))}
          </View>
        </View>
      </View>
      <NavBar />
    </View>
  );
}

function StoryPreview({ renderCanvas }: { renderCanvas: RenderCanvas }) {
  const canvasH = (SCREEN_W * 16) / 9;
  return (
    <View style={[styles.fill, { backgroundColor: '#000' }]}>
      <View style={{ height: STATUS_H }} />
      <View style={{ width: SCREEN_W, height: canvasH, borderRadius: 12, overflow: 'hidden' }}>
        {renderCanvas(SCREEN_W)}
        <View style={styles.storyTop} pointerEvents="none">
          <View style={styles.progress} />
          <NameRow color={DARK} />
        </View>
      </View>
      <View style={styles.storyBottom}>
        <View style={styles.replyField} />
        <Dot size={28} color={DARK} />
      </View>
    </View>
  );
}

function FullscreenPreview({ renderCanvas }: { renderCanvas: RenderCanvas }) {
  const canvasH = (SCREEN_W * 16) / 9;
  const top = (SCREEN_H - NAV_H - canvasH) / 2;
  return (
    <View style={[styles.fill, { backgroundColor: '#000' }]}>
      <View style={{ position: 'absolute', top, width: SCREEN_W, height: canvasH }}>{renderCanvas(SCREEN_W)}</View>
      <View style={styles.sideActions} pointerEvents="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <Dot key={i} size={i === 0 ? 44 : 34} color={DARK} />
        ))}
      </View>
      <View style={styles.fullscreenCaption} pointerEvents="none">
        <Bar width={110} color={DARK} />
        <Bar width="80%" color={DARK} />
      </View>
      <NavBar dark />
    </View>
  );
}

/* ---------- Placeholder ---------- */

export function CanvasPlaceholder({
  width,
  ratio,
  dark,
  onPress,
}: {
  width: number;
  ratio: number;
  dark?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width,
        height: width / ratio,
        backgroundColor: dark ? '#1c1c1e' : '#f2f2f4',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <Ionicons name="image-outline" size={44} color={dark ? '#8e8e93' : '#a0a0a8'} />
      <Text style={{ color: dark ? '#c7c7cc' : '#6e6e76', fontSize: 16, fontWeight: '500' }}>Tap to add a photo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { width: SCREEN_W, height: SCREEN_H, backgroundColor: '#fff' },
  topBar: { height: 48, justifyContent: 'center', paddingHorizontal: 16 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, height: 56 },
  caption: { gap: 8, paddingHorizontal: 14, paddingVertical: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 14, paddingTop: 12 },
  nav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: NAV_H,
    paddingBottom: 30,
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: LIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navDark: { backgroundColor: '#000', borderTopColor: '#222' },
  post: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 12 },
  card: { borderRadius: 16, overflow: 'hidden', alignSelf: 'flex-start', marginTop: 4 },
  storyTop: { position: 'absolute', top: 8, left: 0, right: 0, gap: 4 },
  progress: { height: 3, borderRadius: 2, marginHorizontal: 10, backgroundColor: DARK },
  storyBottom: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingTop: 12 },
  replyField: { flex: 1, height: 44, borderRadius: 22, borderWidth: 1, borderColor: DARK },
  sideActions: { position: 'absolute', right: 14, bottom: NAV_H + 90, alignItems: 'center', gap: 22 },
  fullscreenCaption: { position: 'absolute', left: 14, right: 90, bottom: NAV_H + 20, gap: 8 },
});
