# Editing the game audio

The game build uses the finished MP3s. To change a sound, edit the original 48 kHz stereo FLAC in [raw/](raw/) or adjust the cuts and fades in [master.py](master.py).

| Source | Game files | Edit |
| --- | --- | --- |
| `paws-before-breakfast.flac` | `paws.mp3` | 42 bars at 93.75 BPM, 107.52 seconds |
| `window-seat.flac` | `music.mp3` | 16 bars at 90 BPM, 42⅔ seconds |
| `meow.flac` | `meow1.mp3` through `meow3.mp3` | Three calls from one take |
| `cup`, `paw`, `purr`, `trill`, `water` | Matching MP3 names | One effect per take |

For an optional rebuild, install Python 3 with NumPy and make sure `ffmpeg` with `libmp3lame` is on your PATH. From the repository root, run

```sh
python3 source/audio/master.py audio-preview
```

The script creates a new folder and refuses to overwrite an existing one. Listen to the ten files, check both tracks on repeat, then replace only the game MP3s you want to change and rebuild the game. Both loops use the full decoded track.

The original cuts were verified with Python 3.11, NumPy 1.26.4 and FFmpeg 7.1.1. Different encoder versions can produce different MP3 bytes.
