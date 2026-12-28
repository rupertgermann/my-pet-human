# My Pet Human

**[Play on GitHub Pages](https://rupertgermann.github.io/my-pet-human/)** · [Play on itch.io](https://rupger.itch.io/my-pet-human) · [Play on ChatGPT Sites](https://my-pet-human.rg-sora.chatgpt.site/) · [Download v1.0.0 with source](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip)

**English** · [Deutsch](README.de.md)

It's 6:35 a.m. and Alex is still asleep. You could meow. You could also stand on Alex's nose.

[![Choose your cat and human in My Pet Human](docs/screenshots/title-en.webp)](https://rupertgermann.github.io/my-pet-human/)

You're the cat. The human is your pet. Pick Lear, Loki, Milo, Pip, Momo or Suki, choose a woman or a man and give your human a name. You can switch characters mid-game by tapping either portrait.

## Get your human out of bed

On a phone, push the **left joystick** up toward the bed and tap the **green up arrow** with your right thumb while you keep moving. On a keyboard, hold **W** and press **Space**. Let go once your paws touch the quilt.

Pace back and forth on your human or stay put and knead. If you're playing as Loki, Alex might have a question about how much fluff weighs. The empty side of the mattress is safe if you want to let Alex sleep.

[How to jump with two thumbs](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-Zwei-Daumen.mp4) · Mobile demo with touch indicators

[Watch Loki wake Alex](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-weckt-Alex.mp4) · 10-second MP4 with German dialogue

| Wake-up call | Apartment overview |
| --- | --- |
| ![Loki stands on the quilt as Alex wakes up](docs/screenshots/bed-en.webp) | ![The apartment and its activity markers](docs/screenshots/room-en.webp) |

## A three-heart day

Keep an eye on food and water. When your human gets stuck answering emails, sit on the keyboard. Check the pause menu for today's wish. If it's a game of catch, chase down all three throws of the yarn ball.

At bedtime you earn one heart for a well-fed, hydrated human, one for a screen break and one for fulfilling the wish while keeping your human in a good mood. The star opens your Paw Album. There are 12 memories to collect, including the one for knocking a mug off the table.

## Controls

Steer with your left thumb. Use your right to jump, meow or interact with whatever's nearby. You can also tap the floor to walk or tap a piece of furniture to use it. The button at the bottom takes you to the suggested activity. Tap the house to choose a different destination.

<img src="docs/screenshots/mobile-en.webp" alt="Touch controls with a joystick on the left and action buttons on the right" width="240">

| Action | Keyboard or mouse |
| --- | --- |
| Walk | WASD, arrow keys or drag |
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

Tap **EN** or **DE** on the title screen or in the pause menu. English is the default. In the pause menu, tap the track name to toggle music or the button beside it to switch tracks. The speaker mutes all sound.

## Play offline and save

Unzip [My-Pet-Human-v1.0.0.zip](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip) and open **My-Pet-Human.html** in a browser with WebGL 2. That one file includes the game, graphics, music and sound effects.

Your browser saves progress locally after each completed action if it allows storage. GitHub Pages, itch.io, ChatGPT Sites and the offline file have separate saves. Return to the same address in the same browser profile to continue. Your human's needs stay put while the game is closed.

## Build

Use Node.js 24 and npm. In the project root, run

```sh
npm ci
npm run check
npm run build
npm run build:web
```

The checks cover JavaScript syntax, movement, collisions and daily routines. The two builds produce **My-Pet-Human.html** and the static website in `dist/`. Set `SITE_URL` to the public address with a trailing slash when building the website to give the share image an absolute URL.

The [portrait renderers](source/portraits/README.md) and [lossless audio sources](source/audio/README.md) are included. To test two simultaneous touches after building, run `npx playwright install chromium --only-shell` and `npm run test:touch`. Chromium holds the joystick while Loki jumps onto the quilt, then checks the other action buttons and the landing.

To render the [sharing images](source/share-card.mjs) from the offline build, run `npx playwright install webkit` and `node source/share-card.mjs`. The two social previews and the 630 × 500 [itch.io cover](docs/itch-cover.jpg) appear in `test-results/share-card/`.

To try the website locally, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist` and open [localhost](http://127.0.0.1:8000/).

The optional [pre-push hook](.githooks/pre-push) checks the commit you're pushing. To enable it in a fresh clone, run `git config core.hooksPath .githooks`. If you already use hooks, combine them first.

The [deployment workflow](.github/workflows/pages.yml) runs on pushes to `main` or manually from Actions. It checks the game and verifies a public ZIP with the matching source, original media and offline game. Open **Source & license** on the title screen to download that build.

GitHub Pages and [itch.io](https://rupger.itch.io/my-pet-human) use the same web files. After Pages deploys, Butler updates the `html5` channel only if the files have changed. The upload requires the repository variable `ENABLE_ITCH_PUBLISH=true` and the `BUTLER_API_KEY` secret in the `itch-io` environment, which only allows deployments from `main`.

## Credits and license

- **Implementation** · Rupert Germann with OpenAI Codex.
- **AI disclosure** · OpenAI Codex generated the game code and voxel artwork. YuE2 in Remiqora generated “Paws Before Breakfast”. OpenAI Sound generated “Window Seat” and the sound effects.

My Pet Human 1.0.0 uses the [noncommercial copyleft license 1.0](docs/licensing/LICENSE.en.md). See the [adoption notice](LICENSE.md) for what it covers. If you distribute or host a version, keep the credits and license terms and provide the matching source free of charge. Three.js, Nunito, Silkscreen and esbuild keep their [own licenses](THIRD_PARTY_NOTICES.md).

## Support

Support development on [Patreon](https://patreon.com/rupertgermann) or [Buy Me a Coffee](https://buymeacoffee.com/rupertgermann).
