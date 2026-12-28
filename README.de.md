# My Pet Human

**[Auf GitHub Pages spielen](https://rupertgermann.github.io/my-pet-human/)** · [Auf itch.io spielen](https://rupger.itch.io/my-pet-human) · [Auf ChatGPT Sites spielen](https://my-pet-human.rg-sora.chatgpt.site/) · [Version 1.0.0 mit Quellcode herunterladen](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip)

[English](README.md) · **Deutsch**

Es ist 6:35 Uhr und Alex schläft noch. Du könntest miauen. Oder du stellst dich einfach auf Alex’ Nase.

[![Wähle deine Katze und deinen Menschen in My Pet Human](docs/screenshots/title-de.webp)](https://rupertgermann.github.io/my-pet-human/)

Du bist die Katze. Du hältst dir einen Menschen. Such dir Lear, Loki, Milo, Pip, Momo oder Suki aus, wähle Frau oder Mann und gib deinem Menschen einen Namen. Zum Wechseln tippst du im Spiel auf eines der beiden Porträts.

## So kriegst du deinen Menschen aus dem Bett

Schieb auf dem Handy den **linken Joystick** nach oben Richtung Bett. Lass den Daumen auf dem Stick und tippe mit dem rechten Daumen auf den **grünen Pfeil nach oben**. An der Tastatur hältst du **W** und drückst die **Leertaste**. Lass los, sobald deine Pfoten auf der Decke landen.

Lauf auf deinem Menschen hin und her oder bleib stehen und tretle ein bisschen. Spielst du als Loki, fragt dich Alex vielleicht, wie viel Flausch eigentlich wiegt. Auf der freien Seite der Matratze kannst du herumturnen, ohne Alex zu wecken.

[Mit zwei Daumen aufs Bett](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-Zwei-Daumen.mp4) · Im Handyvideo zeigen Ringe, wohin du tippst.

[So weckt Loki Alex](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/Loki-weckt-Alex.mp4) · 10 Sekunden Spielvideo auf Deutsch

| Weckdienst | Wohnungsübersicht |
| --- | --- |
| ![Loki steht auf der Bettdecke und Alex wird wach](docs/screenshots/bed-de.webp) | ![Die Wohnung mit den Symbolen für die einzelnen Aktionen](docs/screenshots/room-de.webp) |

## Drei Herzen für einen Tag

Pass auf, dass dein Mensch genug isst und trinkt. Wenn er mal wieder zu viele Mails beantwortet, setz dich auf die Tastatur. Im Pausenmenü steht der Tageswunsch. Wünscht sich dein Mensch eine Runde Wolle, fang das Knäuel bei allen drei Würfen.

Beim Zubettgehen gibt es ein Herz fürs Essen und Trinken, eins für die Bildschirmpause und eins, wenn du den Tageswunsch erfüllst und dein Mensch gute Laune hat. Der Stern öffnet dein Pfotenalbum. Dort kannst du zwölf Erinnerungen sammeln. Eine davon bekommst du, wenn du die Tasse vom Tisch schubst.

## Steuerung

Mit dem linken Daumen steuerst du die Katze. Mit dem rechten kannst du gleichzeitig springen, miauen oder die Aktion in deiner Nähe auslösen. Du kannst auch direkt auf den Boden oder ein Möbelstück tippen. Die Schaltfläche unten führt dich zur vorgeschlagenen Aufgabe. Über das Haus wählst du ein anderes Ziel.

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

Beim ersten Start ist Englisch eingestellt. Mit **EN** und **DE** auf dem Startbildschirm oder im Pausenmenü wechselst du die Sprache. Tippe im Pausenmenü auf den Musiktitel, um die Musik ein- oder auszuschalten. Mit der Taste daneben wechselst du das Stück. Der Lautsprecher schaltet den gesamten Ton stumm.

## Offline spielen und speichern

Entpacke [My-Pet-Human-v1.0.0.zip](https://github.com/rupertgermann/my-pet-human/releases/download/v1.0.0/My-Pet-Human-v1.0.0.zip) und öffne **My-Pet-Human.html** in einem Browser mit WebGL 2. In dieser einen Datei stecken das Spiel, alle Grafiken, die Musik und die Geräusche.

Dein Browser speichert nach jeder abgeschlossenen Aktion lokal, sofern er das Speichern erlaubt. GitHub Pages, itch.io, ChatGPT Sites und die Offline-Datei haben getrennte Spielstände. Öffne zum Weiterspielen dieselbe Adresse im selben Browserprofil. Solange das Spiel geschlossen ist, ändern sich die Bedürfnisse deines Menschen nicht.

## Build

Du brauchst Node.js 24 und npm. Führe im Projektverzeichnis diese Befehle aus.

```sh
npm ci
npm run check
npm run build
npm run build:web
```

Die Tests prüfen die JavaScript-Syntax, die Bewegung, die Kollisionen und den Tagesablauf. Die beiden Builds erzeugen **My-Pet-Human.html** und die statische Website in `dist/`. Wenn du beim Web-Build die öffentliche Adresse mit abschließendem Schrägstrich als `SITE_URL` angibst, erhält das Vorschaubild für geteilte Links eine absolute URL.

Die [Vorlagen für die Porträts](source/portraits/README.md) und die [verlustfreien Tonspuren](source/audio/README.md) liegen bei. Mit `npx playwright install chromium --only-shell` und `npm run test:touch` kannst du nach dem Build zwei gleichzeitige Berührungen testen. Der Test hält den Joystick gedrückt, lässt Loki springen und prüft die Landung auf der Decke und die anderen Aktionstasten.

Die [Vorschaubilder für geteilte Links](source/share-card.mjs) erzeugst du nach dem Offline-Build mit `npx playwright install webkit` und `node source/share-card.mjs`. Die beiden Vorschaubilder und das [Titelbild für itch.io](docs/itch-cover.jpg) im Format 630 × 500 Pixel liegen anschließend in `test-results/share-card/`.

Zum lokalen Testen der Website reicht `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Öffne anschließend [das Spiel](http://127.0.0.1:8000/).

Der optionale [Pre-Push-Hook](.githooks/pre-push) prüft den Commit, den du pushst. In einem frisch geklonten Repository aktivierst du ihn mit `git config core.hooksPath .githooks`. Falls du bereits Hooks nutzt, führe sie vorher zusammen.

Die [Veröffentlichung](.github/workflows/pages.yml) startet bei jedem Push auf `main` oder manuell über Actions. Der Workflow testet das Spiel und prüft das öffentliche ZIP mit dem passenden Quellcode, den Originalmedien und der Offline-Version. Über **Quellcode & Lizenz** auf dem Startbildschirm kannst du genau diese Fassung herunterladen.

GitHub Pages und [itch.io](https://rupger.itch.io/my-pet-human) verwenden dieselben Spieldateien. Nach der Veröffentlichung auf GitHub Pages aktualisiert Butler den Kanal `html5`, sofern sich die Dateien geändert haben. Dafür muss im Repository `ENABLE_ITCH_PUBLISH=true` gesetzt sein. Der Schlüssel `BUTLER_API_KEY` liegt in der GitHub-Umgebung `itch-io`, die nur Veröffentlichungen von `main` zulässt.

## Mitwirkende und Lizenz

- **Umsetzung** · Rupert Germann mit OpenAI Codex.
- **KI-Hinweis** · OpenAI Codex generierte den Spielcode und die Voxelgrafik. „Paws Before Breakfast“ entstand mit YuE2 in Remiqora. „Window Seat“ und die Geräusche entstanden mit OpenAI Sound.

Für My Pet Human 1.0.0 gilt die [nichtkommerzielle Lizenz mit Copyleft 1.0](docs/licensing/LICENSE.de.md). Die [Freigabeerklärung](LICENSE.md) legt den Umfang fest. Wenn du eine Version weitergibst oder online zum Spielen bereitstellst, behalte die Namensnennung und die Lizenzbedingungen bei und biete den passenden Quellcode kostenlos an. Für Three.js, Nunito, Silkscreen und esbuild gelten die [jeweiligen Lizenzen](THIRD_PARTY_NOTICES.md).

## Unterstützung

Du kannst die Entwicklung auf [Patreon](https://patreon.com/rupertgermann) oder über [Buy Me a Coffee](https://buymeacoffee.com/rupertgermann) unterstützen.
