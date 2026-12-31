# My Pet Human

**[Auf GitHub Pages spielen](https://rupertgermann.github.io/my-pet-human/)** · [Auf itch.io spielen](https://rupger.itch.io/my-pet-human) · [Auf ChatGPT Sites spielen](https://my-pet-human.rg-sora.chatgpt.site/) · [Version 1.0.0 mit Quellcode herunterladen](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip)

[English](README.md) · **Deutsch**

Es ist 6:35 Uhr und Alex schläft noch. Du könntest miauen. Oder du stellst dich auf Alex' Nase.

[![Wähle deine Katze und deinen Menschen in My Pet Human](docs/screenshots/title-de.webp)](https://rupertgermann.github.io/my-pet-human/)

Du bist die Katze. Du hältst dir einen Menschen. Such dir Lear, Loki, Milo, Pip, Momo oder Suki aus. Wähle eine Frau oder einen Mann und gib deinem Menschen einen Namen. Um im Spiel die Katze oder den Menschen zu wechseln, tippe auf das jeweilige Porträt.

## So kriegst du deinen Menschen aus dem Bett

Auf dem Handy hältst du den **linken Joystick** nach oben Richtung Bett. Tippe dabei mit dem rechten Daumen auf den **grünen Pfeil nach oben**.

An der Tastatur hältst du **W** gedrückt und drückst die **Leertaste**.

Lass los, sobald deine Pfoten auf der Decke landen. Lauf auf deinem Menschen hin und her oder bleib stehen und tretle. Spielst du als Loki, fragt dich Alex vielleicht, wie viel Flausch eigentlich wiegt. Auf der freien Seite der Matratze kannst du herumturnen, ohne Alex zu wecken.

[Mit zwei Daumen aufs Bett](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-Zwei-Daumen.mp4) · Im Handyvideo zeigen Ringe, wohin du tippst.

[So weckt Loki Alex](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-weckt-Alex.mp4) · 10 Sekunden Spielvideo auf Deutsch

| Weckdienst | Wohnungsübersicht |
| --- | --- |
| ![Loki steht auf der Bettdecke und Alex wird wach](docs/screenshots/bed-de.webp) | ![Die Wohnung mit den Symbolen für die einzelnen Aktionen](docs/screenshots/room-de.webp) |

## So verdienst du drei Herzen

Ruf deinen Menschen zum Frühstück an den Kühlschrank und zum Trinken ans Spülbecken. Wenn er mal wieder zu viele Mails beantwortet, setz dich auf die Tastatur.

Im Pausenmenü steht der Tageswunsch. Wünscht sich dein Mensch "Eine Runde Wolle", fang das Knäuel bei allen drei Würfen. Lauf dazu zum Knäuel oder tippe es an.

Beim Zubettgehen bekommst du für jede erfüllte Bedingung ein Herz.

- Sättigung und Wasser liegen jeweils bei mindestens 34 %.
- Dein Mensch hat eine Bildschirmpause gemacht.
- Du hast den Tageswunsch erfüllt und die Laune liegt bei mindestens 60 %.

Tippe auf den Stern, um dein Pfotenalbum zu öffnen. Dort kannst du zwölf Erinnerungen sammeln. Für "Schwerkraft geprüft" schubst du die gelbe Tasse vom Tisch.

## Steuerung

Mit dem linken Daumen steuerst du die Katze. Mit dem rechten springst du, miaust oder löst eine Aktion in deiner Nähe aus.

Tippe auf den Boden, um dorthin zu laufen, oder auf ein Möbelstück, um es zu benutzen. Die Taste unten führt dich zur vorgeschlagenen Aufgabe. Tippe auf das Haus, um ein anderes Ziel zu wählen.

<img src="docs/screenshots/mobile-de.webp" alt="Auf dem Handy ist links der Joystick und rechts sind die Aktionstasten" width="240">

| Aktion | Tastatur oder Maus |
| --- | --- |
| Laufen | WASD, Pfeiltasten oder mit der Maus ziehen |
| Rennen | Beim Laufen die Umschalttaste halten |
| Springen | Leertaste |
| Miauen | M |
| Aktion in der Nähe | E |
| Zum Menschen | F |
| Wohnungsübersicht | Tab |
| Ansicht vergrößern, verkleinern oder zurücksetzen | +, − oder 0 |
| Pfotenalbum | B |
| Hilfe | H |
| Pause | Esc oder P |

Beim ersten Start ist Englisch eingestellt. Auf dem Startbildschirm und im Pausenmenü wechselst du die Sprache mit **EN** und **DE**.

Tippe im Pausenmenü auf den Musiktitel, um die Musik ein- oder auszuschalten. Mit der Taste daneben wechselst du das Stück. Mit dem Lautsprecher schaltest du den gesamten Ton stumm.

## Offline spielen und speichern

Entpacke [My-Pet-Human-v1.0.0.zip](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip) und öffne `My-Pet-Human.html` in einem Browser mit WebGL 2. Die Datei enthält das Spiel samt Grafiken, Musik und Geräuschen.

Wenn dein Browser lokalen Speicher zulässt, speichert das Spiel nach jeder abgeschlossenen Aktion. Solange das Spiel geschlossen ist, ändern sich die Bedürfnisse deines Menschen nicht.

GitHub Pages, itch.io, ChatGPT Sites und die Offline-Datei haben getrennte Spielstände. Öffne zum Weiterspielen dieselbe Adresse oder Datei im selben Browserprofil.

## Build

Du brauchst Node.js 24 und npm. Führe im Projektverzeichnis diese Befehle aus.

```sh
npm ci
npm run check
npm run build
npm run build:web
```

- `npm run check` prüft die JavaScript-Syntax und testet Bewegung, Kollisionen und Tagesablauf.
- `npm run build` erzeugt die Offline-Datei `My-Pet-Human.html`.
- `npm run build:web` legt die statische Website in `dist/` ab. Damit das Vorschaubild eine absolute URL erhält, setze `SITE_URL` auf die öffentliche Adresse der Website mit einem Schrägstrich am Ende.

Starte den lokalen Webserver und öffne [das Spiel](http://127.0.0.1:8000/) im Browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Optionale Werkzeuge

### Steuerung mit zwei Daumen testen

Erstelle zuerst die Offline-Datei. Der Test in Chromium hält den Joystick gedrückt und lässt Loki gleichzeitig springen. Dann prüft er die Landung auf der Decke und die anderen Aktionstasten.

```sh
npx playwright install chromium --only-shell
npm run test:touch
```

### Vorschaubilder erstellen

Das [Skript für die Vorschaubilder](source/share-card.mjs) öffnet die Offline-Datei in WebKit. Es speichert zwei Vorschaubilder für geteilte Links und das [Titelbild für itch.io](docs/itch-cover.jpg) mit 630 × 500 Pixeln in `test-results/share-card/`.

```sh
npx playwright install webkit
node source/share-card.mjs
```

Im Repository findest du auch die [Skripte für die Porträts](source/portraits/README.md) und die [verlustfreien Tonspuren](source/audio/README.md).

### Vor dem Push prüfen

Der [Pre-Push-Hook](.githooks/pre-push) führt die Tests und beide Builds für den Commit aus, den du pushst. Falls du schon eigene Hooks nutzt, führe sie vor dem Aktivieren mit diesem Hook zusammen.

```sh
git config core.hooksPath .githooks
```

## Veröffentlichung

Jeder Push auf `main` startet den [Workflow für die Veröffentlichung](.github/workflows/pages.yml). Du kannst ihn auch in GitHub Actions für `main` starten.

Vor der Veröffentlichung auf GitHub Pages testet der Workflow das Spiel und prüft die öffentliche ZIP-Datei. Sie enthält die Offline-Version, den passenden Quellcode und die Originalmedien. Auf dem Startbildschirm kannst du sie unter **Quellcode & Lizenz** herunterladen.

GitHub Pages und [itch.io](https://rupger.itch.io/my-pet-human) verwenden dieselben Spieldateien. Nach der Veröffentlichung auf GitHub Pages aktualisiert Butler den bestehenden Kanal `html5` auf itch.io, wenn sich die Dateien geändert haben.

Setze dafür die Repository-Variable `ENABLE_ITCH_PUBLISH` auf `true`. Hinterlege `BUTLER_API_KEY` als Secret in der GitHub-Umgebung `itch-io`. Diese Umgebung lässt nur Veröffentlichungen von `main` zu.

## Mitwirkende und Lizenz

Rupert Germann hat My Pet Human mit OpenAI Codex entwickelt. Codex generierte den Spielcode und die Voxelgrafik. YuE2 in Remiqora erzeugte "Paws Before Breakfast", OpenAI Sound das Stück "Window Seat" und die Geräusche.

Für My Pet Human 1.0.0 gilt die [nichtkommerzielle Lizenz mit Copyleft 1.0](docs/licensing/LICENSE.de.md). Die [Freigabeerklärung](LICENSE.md) legt fest, was sie umfasst.

Wenn du eine Version weitergibst oder online zum Spielen bereitstellst, behalte die Namensnennung und die Lizenzbedingungen bei. Biete den passenden Quellcode kostenlos an.

Für Three.js, Nunito, Silkscreen und esbuild gelten die [jeweiligen Lizenzen](THIRD_PARTY_NOTICES.md).

## Unterstützung

Du kannst die Entwicklung auf [Patreon](https://patreon.com/rupertgermann) oder über [Buy Me a Coffee](https://buymeacoffee.com/rupertgermann) unterstützen.
