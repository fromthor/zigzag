import type { ComponentRef, Ref } from 'react';
import { Image, View, type ViewStyle } from 'react-native';
import type { Layout, Photo } from '../formats';

type Props = {
  photo: Photo;
  layout: Layout;
  /** Rendered width in points; height follows the layout's aspect ratio. */
  width: number;
  style?: ViewStyle;
  onLoad?: () => void;
  ref?: Ref<ComponentRef<typeof View>>;
};

/** The photo framed on its fill colour, exactly as it will be exported. */
export function FormattedImage({ photo, layout, width, style, onLoad, ref }: Props) {
  const height = (width * layout.canvasHeight) / layout.canvasWidth;
  return (
    <View
      ref={ref}
      collapsable={false}
      style={[{ width, height, backgroundColor: layout.background, overflow: 'hidden' }, style]}
    >
      <Image
        source={{ uri: photo.uri }}
        onLoad={onLoad}
        resizeMode="cover"
        fadeDuration={0}
        style={{
          position: 'absolute',
          left: layout.x * width,
          top: layout.y * height,
          width: layout.w * width,
          height: layout.h * height,
          borderRadius: layout.radius * width,
        }}
      />
    </View>
  );
}
