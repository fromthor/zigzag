import { type ComponentRef, useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, PixelRatio, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import * as Sharing from 'expo-sharing';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { captureRef } from 'react-native-view-shot';
import AddPhotoIcon from '@expo/material-symbols/add_photo_alternate.xml';
import ShareIcon from '@expo/material-symbols/share.xml';

import { computeLayout, PLATFORMS, type PlatformId } from '../formats';
import { usePhoto } from '../PhotoContext';
import { FormattedImage } from './FormattedImage';
import { PhoneFrame } from './PhoneFrame';
import { CanvasPlaceholder, Preview, screenStyleFor } from './Previews';

const isIOS = process.env.EXPO_OS === 'ios';
const FRAME_MARGIN = 48;

/**
 * Every tab has the same stage area, so remembering the last measurement lets a tab that
 * opens for the first time draw the device at its final size straight away.
 */
let lastStage = { width: 0, height: 0 };

/** One platform: the photo framed for the chosen style, shown on a phone, ready to share. */
export function FormatScreen({ platformId }: { platformId: PlatformId }) {
  const platform = PLATFORMS.find((p) => p.id === platformId)!;
  const [formatIndex, setFormatIndex] = useState(0);
  // The header is transparent and floats over the screen, so start below it.
  const headerHeight = useHeaderHeight();
  const format = platform.formats[formatIndex];
  const { photo, analysis, pickPhoto } = usePhoto();
  const [stage, setStage] = useState(lastStage);
  const [exporting, setExporting] = useState(false);
  const exportRef = useRef<ComponentRef<typeof View>>(null);
  const exportLoadedKey = useRef('');

  const layout = useMemo(() => (photo ? computeLayout(photo, format, analysis) : null), [photo, format, analysis]);
  const screen = screenStyleFor(format.preview);
  const exportKey = photo && layout ? `${photo.uri}|${format.id}` : '';

  const onStageLayout = (width: number, height: number) => {
    if (width === stage.width && height === stage.height) return;
    lastStage = { width, height };
    setStage(lastStage);
  };

  const share = useCallback(async () => {
    if (!photo || !layout || !analysis) return;
    setExporting(true);
    try {
      // Wait for the off-screen copy to finish loading its image.
      for (let i = 0; i < 50 && exportLoadedKey.current !== exportKey; i++) {
        await new Promise((r) => setTimeout(r, 50));
      }
      const shot = await captureRef(exportRef, { format: 'png', result: 'tmpfile' });
      // Normalise to the exact pixel size the platform expects.
      const context = ImageManipulator.manipulate(shot);
      context.resize({ width: layout.canvasWidth, height: layout.canvasHeight });
      const image = await context.renderAsync();
      const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.95 });
      await Sharing.shareAsync(saved.uri, {
        mimeType: 'image/jpeg',
        UTI: 'public.jpeg',
        dialogTitle: `Share to ${platform.label}`,
      });
    } catch (e) {
      console.warn(e);
      Alert.alert('Sharing failed', String(e));
    } finally {
      setExporting(false);
    }
  }, [photo, layout, analysis, exportKey, platform.label]);

  const renderCanvas = (width: number) =>
    photo && layout ? (
      <View style={{ width, height: (width * layout.canvasHeight) / layout.canvasWidth }}>
        <FormattedImage photo={photo} layout={layout} width={width} />
        {!analysis && (
          <View style={[StyleSheet.absoluteFill, styles.analyzing]}>
            <ActivityIndicator color="#fff" />
          </View>
        )}
      </View>
    ) : (
      <CanvasPlaceholder width={width} ratio={format.ratio} dark={screen.screenColor === '#000'} onPress={pickPhoto} />
    );

  const canShare = !!photo && !!analysis && !exporting;

  return (
    <View style={[styles.root, { marginTop: headerHeight }]}>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button
          icon={isIOS ? 'photo.badge.plus' : AddPhotoIcon}
          accessibilityLabel={photo ? 'Change photo' : 'Add photo'}
          onPress={pickPhoto}
        />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={isIOS ? 'square.and.arrow.up' : ShareIcon}
          accessibilityLabel={`Share ${format.label.toLowerCase()} for ${platform.label}`}
          disabled={!canShare}
          onPress={share}
        />
      </Stack.Toolbar>

      <View style={[styles.stageArea, photo && styles.stageAreaClear]}>
      <View style={styles.stage} onLayout={(e) => onStageLayout(e.nativeEvent.layout.width, e.nativeEvent.layout.height)}>
        {stage.width > 0 && (
          <PhoneFrame maxWidth={stage.width - FRAME_MARGIN} maxHeight={stage.height} {...screen}>
            <Preview kind={format.preview} renderCanvas={renderCanvas} />
          </PhoneFrame>
        )}
      </View>
      </View>

      <StyleBar
        labels={platform.formats.map((f) => f.short)}
        selected={formatIndex}
        color={platform.color}
        clear={!!photo}
        onSelect={setFormatIndex}
      />

      {/* Full-resolution copy used for export, rendered off-screen. */}
      {photo && layout && (
        <View style={styles.offscreen} pointerEvents="none">
          <FormattedImage
            key={exportKey}
            ref={exportRef}
            photo={photo}
            layout={layout}
            width={layout.canvasWidth / PixelRatio.get()}
            onLoad={() => (exportLoadedKey.current = exportKey)}
          />
        </View>
      )}
      {exporting && (
        <View style={[StyleSheet.absoluteFill, styles.exporting]} pointerEvents="none">
          <ActivityIndicator size="large" color="#111" />
        </View>
      )}
    </View>
  );
}

/** A row of one-word style names above the tab bar; the selected one is in the platform colour. */
function StyleBar({
  labels,
  selected,
  color,
  clear,
  onSelect,
}: {
  labels: string[];
  selected: number;
  color: string;
  clear?: boolean;
  onSelect: (i: number) => void;
}) {
  return (
    <View style={[styles.styleBar, clear && styles.styleBarClear]} accessibilityRole="tablist">
      {labels.map((label, i) => {
        const active = i === selected;
        return (
          <Pressable
            key={label}
            onPress={() => onSelect(i)}
            style={styles.styleItem}
            android_ripple={{ color: '#00000014', borderless: true, radius: 36 }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            {/* The selected style is heavier as well, since some platform colours are black too. */}
            <Text style={[styles.styleText, active && { color, fontWeight: '800' }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#c4c6cc',
  },
  stageArea: { flex: 1, backgroundColor: '#d9dbe0' },
  // With a photo, the blurred photo behind shows through these tints.
  stageAreaClear: { backgroundColor: 'rgba(217,219,224,0.6)' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', marginVertical: 36 },
  styleBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 4,
    backgroundColor: '#eceef2',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#c4c6cc',
  },
  styleBarClear: { backgroundColor: 'rgba(236,238,242,0.7)' },
  styleItem: { paddingHorizontal: 14, height: 40, justifyContent: 'center', alignItems: 'center' },
  styleText: { fontSize: 13, fontWeight: '500', letterSpacing: 1.2, color: '#000' },
  analyzing: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.15)' },
  exporting: { alignItems: 'center', justifyContent: 'center' },
  offscreen: { position: 'absolute', left: -10000, top: 0, opacity: 1 },
});
