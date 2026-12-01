"""Synthesise the ambient bed that plays behind the site, if a reader asks
for it.

This is a made thing, not a recording. It does not pretend to be the sound
of Mookane and it is not labelled as if it were — if the farm ever records a
morning out there, that would be worth more than this and should replace it.

----------------------------------------------------------------------------
Why it loops without a seam
----------------------------------------------------------------------------
The usual way to loop a pad is to crossfade the end into the start, which
always leaves a soft spot you can hear once you know it is there. There is a
better way: if every frequency in the piece is an exact integer multiple of
1/LOOP, then every oscillator completes a whole number of cycles in one loop
and the waveform arrives back at precisely its own starting value. No fade,
no seam, nothing to hear.

So every pitch below is snapped to the nearest multiple of 1/LOOP before it
is used, which moves it by at most a fiftieth of a cent, and every slow swell
has a period that divides LOOP exactly.

The air layer is noise, which has no periodicity to exploit — so it is built
in the frequency domain instead, as a sum of those same harmonics with random
phases. That is noise which is periodic by construction.

----------------------------------------------------------------------------
    python scripts/gen-ambience.py
----------------------------------------------------------------------------
"""
import os
import subprocess
import wave

import numpy as np

SR = 44100
LOOP = 48.0                      # seconds
N = int(SR * LOOP)
FF = ('C:/Users/olara/AppData/Local/Microsoft/WinGet/Packages/'
      'Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/'
      'ffmpeg-9.0.2-full_build/bin/ffmpeg.exe')
OUT_DIR = 'public/ambience'
STEM = 'tsoo13-ambience'

rng = np.random.default_rng(1113)
t = np.arange(N) / SR


def snap(freq):
    """Nearest frequency that completes a whole number of cycles in LOOP."""
    return max(1, round(freq * LOOP)) / LOOP


# A2 with its fifth, octave, ninth and third — open and warm rather than
# bright. The ninth is what stops it sounding like a church organ.
#   (frequency, level, swell period in seconds, stereo position -1..1)
# The first pass put 74% of the energy between 80 and 160 Hz and almost
# nothing above 320: a low drone rather than a pad, and close to inaudible
# on a phone speaker, which is where most of this site is read. The upper
# voices carry far more now and the tilt rolls off far more gently.
VOICES = [
    (110.00, 0.34, 48.0, -0.15),   # A2, the floor
    (164.81, 0.32, 24.0,  0.25),   # E3, the fifth
    (220.00, 0.34, 16.0, -0.30),   # A3
    (246.94, 0.24, 12.0,  0.35),   # B3, the ninth
    (277.18, 0.34, 48.0 / 5, 0.10),    # C#4, the third
    (329.63, 0.40, 8.0,  -0.40),   # E4
    (440.00, 0.36, 48.0 / 7, 0.45),    # A4
    (554.37, 0.28, 48.0 / 11, -0.45),  # C#5
    (659.25, 0.22, 48.0 / 13, 0.20),   # E5
    (880.00, 0.14, 48.0 / 17, -0.25),  # A5, the last of the air
]

left = np.zeros(N)
right = np.zeros(N)

for freq, level, swell, pan in VOICES:
    f = snap(freq)
    # Two oscillators a hair apart so the voice breathes instead of sitting
    # still. The beat rate is snapped too, or it would not loop.
    #
    # The partner is quiet on purpose. At 0.7 the pair beats between 1.7 and
    # 0.3, which is a 15dB swing every eight seconds — and with every voice
    # beating at the same rate they all did it together, which is where the
    # whole piece's 14dB range came from. At 0.28 the swing is about 4dB,
    # and giving each voice its own beat rate stops them lining up at all.
    beat = snap(0.07 + 0.013 * VOICES.index((freq, level, swell, pan)))
    tone = np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * (f + beat) * t)

    # A gentle swell. The first pass used 0.62 +/- 0.38 and the voices'
    # swells lined up often enough to move the whole piece over a 21dB
    # range, which is a pad that keeps disappearing and coming back —
    # exactly the thing that draws attention to itself. Shallower.
    lfo_hz = snap(1.0 / swell)
    env = 0.88 + 0.12 * np.sin(2 * np.pi * lfo_hz * t)

    # Darker as it goes up: a crude but effective stand-in for a low-pass,
    # and it is what keeps the top of this from glinting.
    # Levels are set per voice above rather than derived, so the tilt is
    # only a last gentle lean away from the top.
    tilt = (110.0 / f) ** 0.08

    voice = tone * env * level * tilt
    left += voice * (1 - max(0.0, pan))
    right += voice * (1 + min(0.0, pan))

# ---- the air layer -------------------------------------------------------
# Noise built from the loop's own harmonics, so it is periodic by
# construction. Weighted to sit low and well under the pad.
spec = np.zeros(N // 2 + 1, dtype=complex)
bins = np.arange(len(spec))
hz = bins * SR / N
# Weighted around the middle rather than down at the bottom: the point of
# this layer is air, and a 1/f noise bed just adds more of the rumble the
# voices already cover.
band = (hz > 220) & (hz < 6000)
weight = np.zeros_like(hz)
weight[band] = (600.0 / hz[band]) ** 0.55
phase = rng.uniform(0, 2 * np.pi, len(spec))
spec = weight * np.exp(1j * phase)
air = np.fft.irfft(spec, n=N)
air /= np.max(np.abs(air)) + 1e-12

# Its own slow swell, so the air moves against the pad rather than with it.
air_env = 0.75 + 0.25 * np.sin(2 * np.pi * snap(1 / 31.0) * t + 1.1)
left += air * air_env * 0.17
right += np.roll(air, SR // 7) * air_env * 0.17   # a touch of width

stereo = np.stack([left, right], axis=1)

# Quiet on purpose. This sits under a page, and the player opens at 35%.
peak = np.max(np.abs(stereo))
stereo = stereo / peak * 0.42

# ---- checks the ear cannot do for you ------------------------------------
# The seam: sample N is the same point in every cycle as sample 0, so the
# wrap should be continuous to within rounding.
seam = abs(stereo[0, 0] - stereo[-1, 0])
step = np.max(np.abs(np.diff(stereo[:, 0])))
rms = np.sqrt(np.mean(stereo ** 2))
print(f'peak        {np.max(np.abs(stereo)):.3f}  (1.0 would clip)')
print(f'rms         {rms:.4f}  ({20 * np.log10(rms):.1f} dBFS)')
print(f'loop seam   {seam:.6f}  vs largest normal step {step:.6f}')
assert np.max(np.abs(stereo)) < 0.999, 'clipping'
assert seam <= step * 2, 'the loop does not join cleanly'

os.makedirs(OUT_DIR, exist_ok=True)
wav_path = os.path.join(OUT_DIR, STEM + '.wav')
with wave.open(wav_path, 'w') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((stereo * 32767).astype('<i2').tobytes())

# ---- two encodings, and the order matters --------------------------------
# All that work to make the waveform join itself is undone by MP3, which
# carries about 25ms of encoder delay and padding that browsers do not strip
# when looping — so an MP3 loop ticks once every pass. Opus signals its
# pre-skip in the stream and decoders honour it, so an Opus loop is actually
# gapless. Opus goes first; MP3 is only the fallback for anything too old to
# take it.
#
# A pad has almost no high end and no transients, so these bitrates cost
# nothing audible, and the file only ever loads for someone who presses play.
outputs = []
for name, args in [
    (STEM + '.ogg', ['-c:a', 'libopus', '-b:a', '56k', '-vbr', 'on', '-application', 'audio']),
    (STEM + '.mp3', ['-c:a', 'libmp3lame', '-b:a', '80k', '-ar', '44100']),
]:
    path = os.path.join(OUT_DIR, name)
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', wav_path, *args, path], check=True)
    outputs.append(path)

os.remove(wav_path)
print()
for path in outputs:
    print(f'{path}  {os.path.getsize(path) / 1024:.0f} KB  for {LOOP:.0f}s')
