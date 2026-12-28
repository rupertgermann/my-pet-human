# Editing the portraits

The game uses eight transparent 320 × 320 WebP portraits from [game/portraits](../../game/portraits/). The portrait renderers use the same voxel models as the game.

| Portraits | Model | Pose, lighting and framing |
| --- | --- | --- |
| A to F · Milo, Pip, Momo, Suki, Lear, Loki | [Cat shapes](../../data.mjs), [fur](../../fur.mjs) and [model](../../cats.mjs) | [cats.mjs](cats.mjs) |
| Woman and man | [Human model](../../game/human.mjs) | [people.mjs](people.mjs) |

To regenerate the portraits, run these commands from the repository root.

```sh
npm ci
npx playwright install chromium --only-shell
node source/portraits/build.mjs portraits-preview
```

The script creates a new folder and refuses to overwrite an existing one. Check the images, copy the ones you want into `game/portraits/`, then rebuild the game.

To use an existing Chromium installation, set `CHROMIUM_EXECUTABLE` to the browser executable and skip the browser installation. Chromium 153.0.8010.12 with SwiftShader reproduced all eight original files byte for byte. Browser versions can change how WebP images are encoded.
