# Developing Zigzag

Expo SDK 58 · React Native 0.88 · TypeScript

## Run in Expo Go

```bash
npm install
npm start          # expo start --go
```

Scan the QR code with the Camera app (iOS) or Expo Go (Android).

Everything works in Expo Go **except receiving photos from other apps' share sheets**. That
needs a native share extension (iOS) and intent filter (Android), which Expo Go can't add.

## Share target (development build)

The `expo-sharing` config plugin in `app.json` registers Zigzag as a share target for one
image. To try it, make a development build:

```bash
npx eas-cli@latest build --profile development --platform ios     # or android
npm run start:dev  # expo start --dev-client
```

Then share a photo from Photos (or any app) and pick Zigzag. `src/useIncomingImage.ts` picks it up.

## How formatting works

| Tab       | Allowed aspect ratios | Output width |
|-----------|-----------------------|--------------|
| Instagram | 4:5 – 1.91:1          | 1080 px      |
| Story     | 9:16                  | 1080 px      |
| X         | 3:4 – 16:9            | 1600 px      |

- Photos already inside the range are exported as they are.
- Photos outside it are framed into the nearest allowed ratio (`src/formats.ts`).
- The fill colour comes from a 48×48 thumbnail (`src/palette.ts`):
  - If ≥60% of the outer edge is one colour (screenshots, product shots), that colour is used and
    the photo goes edge to edge, so it blends in seamlessly.
  - Otherwise the photo's dominant colour, slightly darkened, is used, with a margin and rounded corners.
- Sharing renders a full-resolution copy off-screen, captures it with `react-native-view-shot`,
  normalises it to the exact pixel size and opens the system share sheet.

Add a destination by adding an entry to `FORMATS` in `src/formats.ts` and a preview in
`src/components/Previews.tsx`.

## Files

```
App.tsx                         screen: top bar, phone preview, format tabs, export
src/formats.ts                  aspect-ratio rules and layout math
src/palette.ts                  fill-colour detection (pure, testable)
src/color.ts                    thumbnail loading for palette.ts
src/useIncomingImage.ts         receives images shared from other apps
src/components/PhoneFrame.tsx   iPhone device frame
src/components/Previews.tsx     feed, story and timeline mockups
src/components/FormattedImage.tsx  the framed photo, as exported
```
