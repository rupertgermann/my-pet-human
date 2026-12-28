"""Rebuild the game's MP3s into a new directory from the original stereo takes."""

import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np


RAW = Path(__file__).with_name("raw")
RATE = 48_000
FFMPEG = ["ffmpeg", "-v", "error", "-n"]

# Output name, source take, start and length in seconds, then FFmpeg filters.
EFFECTS = [
    ("meow1", "meow", 0.172, 0.92, "highpass=f=140,volume=10.4dB,"
     "afade=in:st=0:d=0.009,afade=out:st=0.83:d=0.09"),
    ("meow2", "meow", 1.91, 0.73, "highpass=f=140,volume=7.6dB,"
     "afade=in:st=0:d=0.01,afade=out:st=0.63:d=0.10"),
    ("meow3", "meow", 3.61, 0.90, "highpass=f=140,volume=16.5dB,"
     "afade=in:st=0:d=0.011,afade=out:st=0.80:d=0.10"),
    ("purr", "purr", 0.075, 4.82, "highpass=f=29,equalizer=f=180:t=o:w=2:g=5,"
     "equalizer=f=640:t=o:w=2:g=3,volume=8dB,afade=in:st=0:d=0.11,afade=out:st=4.58:d=0.24"),
    ("cup", "cup", 0.277, 0.66, "highpass=f=95,lowpass=f=8500,"
     "afade=in:st=0:d=0.006,afade=out:st=0.56:d=0.10"),
    ("paw", "paw", 0.35, 0.53, "highpass=f=65,volume=26dB,"
     "afade=in:st=0:d=0.01,afade=out:st=0.42:d=0.11"),
    ("water", "water", 0, 0.90, "highpass=f=85,volume=14dB,"
     "afade=in:st=0:d=0.004,afade=out:st=0.81:d=0.09"),
    ("trill", "trill", 1.81, 0.63, "highpass=f=140,volume=23dB,"
     "afade=in:st=0:d=0.01,afade=out:st=0.54:d=0.09"),
]


def samples(seconds):
    return round(RATE * seconds)


def read_music(name):
    raw = subprocess.check_output([
        *FFMPEG, "-i", RAW / f"{name}.flac", "-ar", str(RATE), "-ac", "2", "-f", "s16le", "-"
    ])
    return np.frombuffer(raw, "<i2").reshape(-1, 2).astype(float) / 32768


def window_seat():
    take = read_music("window-seat")
    length = samples(16 * 4 * 60 / 90)
    # Find a quiet stereo crossing before the bass pickup, then blend the two tails.
    low, high = samples(1.905), samples(1.923)
    power = (take[low:high] ** 2 + take[low - 1:high - 1] ** 2).sum(axis=1)
    cut = low + np.argmin(power)
    loop = take[cut:cut + length].copy()
    fade = samples(0.108)
    phase = np.linspace(0, np.pi / 2, fade)[:, None]
    loop[-fade:] = np.cos(phase) * loop[-fade:] + np.sin(phase) * take[cut - fade:cut]
    loop *= 10 ** (-5.5 / 20) / np.abs(loop).max()
    return loop


def paws_before_breakfast():
    take = read_music("paws-before-breakfast")
    length = samples(42 * 4 * 60 / 93.75)
    # Lift the opening arpeggio until the drums come in.
    gain_db = np.interp(np.arange(samples(25.6)),
                        np.array([0, 4.76, 5.55, 24.5, 25.52, 25.6]) * RATE,
                        [1.55, 1.55, 0.9, 0.9, 0, 0])
    take[:len(gain_db)] *= 10 ** (gain_db[:, None] / 20)
    # Carry the next downbeat into the opening, then fade back to the bare plucks.
    loop = take[:length].copy()
    a, b = samples(0.135), samples(0.355)
    loop[:a] = take[length:length + a]
    blend = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, b - a)))[:, None]
    loop[a:b] = take[length + a:length + b] * np.sqrt(1 - blend) + take[a:b] * np.sqrt(blend)
    # The quiet crossing is 22.25 ms before the downbeat.
    return np.roll(loop, samples(0.02225), axis=0) * 10 ** (-3.48 / 20)


def encode_music(path, loop, bitrate, *tags):
    if np.abs(loop).max() > 1:
        raise ValueError(f"{path.name} would clip. Reduce the gain.")
    pcm = np.rint(loop * 32767).astype("<i2").tobytes()
    subprocess.run([
        *FFMPEG, "-f", "s16le", "-ar", str(RATE), "-ac", "2", "-i", "-",
        "-c:a", "libmp3lame", "-b:a", bitrate, "-write_xing", "1", *tags, path
    ], input=pcm, check=True)


def encode_effects(out, scratch):
    # Match the source WAV packet boundaries used for the original filter fades.
    for name, take, start, duration, filters in EFFECTS:
        wav = scratch / f"{take}.wav"
        if not wav.exists():
            subprocess.run([*FFMPEG, "-i", RAW / f"{take}.flac", "-c:a", "pcm_s16le", wav],
                           check=True)
        subprocess.run([
            *FFMPEG, "-ss", str(start), "-i", wav, "-t", str(duration),
            "-af", "aformat=channel_layouts=mono," + filters, "-ar", "32000", "-ac", "1",
            "-c:a", "libmp3lame", "-b:a", "96k", out / f"{name}.mp3"
        ], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="A new folder for the ten MP3 files")
    out = parser.parse_args().output
    if out.exists():
        parser.error(f"{out} already exists. Choose a new folder.")
    out.mkdir(parents=True)

    with TemporaryDirectory(dir=out) as scratch:
        encode_effects(out, Path(scratch))
    encode_music(out / "music.mp3", window_seat(), "160k")
    encode_music(out / "paws.mp3", paws_before_breakfast(), "192k",
                 "-id3v2_version", "3", "-metadata", "title=Paws Before Breakfast",
                 "-metadata", "comment=Game loop, 42 bars")


if __name__ == "__main__":
    main()
