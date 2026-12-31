# My Pet Human

**[Play on GitHub Pages](https://rupertgermann.github.io/my-pet-human/)** · [Play on itch.io](https://rupger.itch.io/my-pet-human) · [Play on ChatGPT Sites](https://my-pet-human.rg-sora.chatgpt.site/) · [Download v1.0.0 with source](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip)

**English** · [Deutsch](README.de.md)

It's 6:35 a.m. and Alex is still asleep. You could meow. You could also stand on Alex's nose.

[![Choose your cat and human in My Pet Human](docs/screenshots/title-en.webp)](https://rupertgermann.github.io/my-pet-human/)

You're the cat. The human is your pet. Play as Lear, Loki, Milo, Pip, Momo or Suki. Choose a woman or a man and give your human a name. Tap either portrait to switch characters while you play.

## Get your human out of bed

- On a phone, push the **left joystick** up toward the bed. Keep it there and tap the **green up arrow** with your right thumb.
- On a keyboard, hold **W** and press **Space**.

Let go when your paws touch the quilt. Walk back and forth on Alex or stand still and knead. If you're Loki, Alex may ask how much fluff weighs. To let Alex sleep, stick to the empty side of the bed.

[Jump onto the bed with two thumbs](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-Zwei-Daumen.mp4) · Circles show where to touch the screen.

[Watch Loki wake Alex](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-weckt-Alex.mp4) · 10 seconds, with German dialogue

| Wake-up call | Apartment overview |
| --- | --- |
| ![Loki stands on the quilt as Alex wakes up](docs/screenshots/bed-en.webp) | ![The apartment and its activity markers](docs/screenshots/room-en.webp) |

## Earn three hearts

Call your human to the fridge for breakfast and to the sink for a drink. If Alex gets stuck answering emails, sit on the keyboard.

Check the pause menu for today's wish. If Alex wants to play catch, run up to the yarn or tap it on each of the three throws.

At bedtime, each of these goals earns you one heart.

- The food and water meters both read at least 34%.
- Your human took a screen break.
- You granted today's wish and the mood meter reads at least 60%.

Tap the star to open your Paw Album. Knock the yellow mug off the table to unlock "Gravity works", one of 12 memories.

## Controls

Steer with your left thumb. Use your right thumb to jump, meow or interact with whatever's nearby.

Tap the floor to walk or a piece of furniture to use it. The button at the bottom takes you to the suggested activity. Tap the house to pick another destination.

<img src="docs/screenshots/mobile-en.webp" alt="Touch controls with a joystick on the left and action buttons on the right" width="240">

| Action | Keyboard or mouse |
| --- | --- |
| Walk | WASD, arrow keys or drag with the mouse |
| Run | Hold Shift while moving |
| Jump | Space |
| Meow | M |
| Use the nearby action | E |
| Go to your human | F |
| Apartment overview | Tab |
| Zoom in, out or reset | +, − or 0 |
| Paw Album | B |
| Help | H |
| Pause | Esc or P |

The game starts in English. Tap **EN** or **DE** on the title screen or in the pause menu to change the language.

In the pause menu, tap the track name to turn music on or off. Tap the button beside it to switch tracks. The speaker mutes all sound.

## Play offline and save

Unzip [My-Pet-Human-v1.0.0.zip](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip) and open `My-Pet-Human.html` in a browser with WebGL 2. That file contains the game, graphics, music and sound effects.

If your browser allows local storage, the game saves after each action. Your human's needs stay the same while the game is closed.

GitHub Pages, itch.io, ChatGPT Sites and the offline file each have their own save. To continue, open the same address or file in the same browser profile.

## Build

Use Node.js 24 and npm. Run these commands in the project root.

```sh
npm ci
npm run check
npm run build
npm run build:web
```

- `npm run check` checks JavaScript syntax and tests movement, collisions and daily routines.
- `npm run build` creates the offline game in `My-Pet-Human.html`.
- `npm run build:web` creates the website in `dist/`. To give the preview image an absolute URL, set `SITE_URL` to the site's public address with a trailing slash.

To try the website locally, run the server and open [the game](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Optional tools

### Test touch controls

Build the offline game first. The Chromium test holds the joystick while Loki jumps. It checks that Loki lands on the quilt and that the other action buttons work.

```sh
npx playwright install chromium --only-shell
npm run test:touch
```

### Render preview images

The [preview script](source/share-card.mjs) uses the offline game to render two social previews and the 630 × 500 pixel [itch.io cover](docs/itch-cover.jpg). It writes all three images to `test-results/share-card/`.

```sh
npx playwright install webkit
node source/share-card.mjs
```

The repository also includes the [portrait renderers](source/portraits/README.md) and [lossless audio sources](source/audio/README.md).

### Check commits before pushing

The [pre-push hook](.githooks/pre-push) runs the checks and both builds on the commit you're pushing. If you already use hooks, combine them before you enable this one.

```sh
git config core.hooksPath .githooks
```

## Deployment

The [deployment workflow](.github/workflows/pages.yml) runs on pushes to `main`. You can also run it manually on `main` in GitHub Actions.

Before publishing to GitHub Pages, the workflow tests the game and verifies the public ZIP. The ZIP contains the offline game, matching source and original media. Players can download it under **Source & license** on the title screen.

After GitHub Pages deploys, Butler uploads the same files to the existing `html5` channel on [itch.io](https://rupger.itch.io/my-pet-human) if the files have changed.

To enable uploads, set the repository variable `ENABLE_ITCH_PUBLISH` to `true`. Add the `BUTLER_API_KEY` secret to the `itch-io` environment. That environment only allows deployments from `main`.

## Credits and license

Rupert Germann built My Pet Human with OpenAI Codex. Codex generated the game code and voxel artwork. YuE2 in Remiqora generated "Paws Before Breakfast". OpenAI Sound generated "Window Seat" and the sound effects.

My Pet Human 1.0.0 uses the [noncommercial copyleft license 1.0](docs/licensing/LICENSE.en.md). The [adoption notice](LICENSE.md) lists what it covers. If you distribute or host a version, keep the credits and license terms and provide the matching source free of charge.

Three.js, Nunito, Silkscreen and esbuild keep their [own licenses](THIRD_PARTY_NOTICES.md).

## Support

Support development on [Patreon](https://patreon.com/rupertgermann) or [Buy Me a Coffee](https://buymeacoffee.com/rupertgermann).
