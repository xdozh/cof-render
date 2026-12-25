"""Synthesized SFX (whoosh, ting, temple bell, tanpura-style drone) + demo mix over a voice track.
ponytail: synthesized placeholders; swap in CC0 library sounds (Freesound/Pixabay) in sfx/ when available.
Usage: python sfx.py <voice.wav> <out.wav>
"""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 24000
OUT = Path(__file__).resolve().parent / "sfx"
OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(0)
t_ = lambda s: np.arange(int(SR * s)) / SR


def whoosh(d=0.6):
    from scipy.signal import butter, sosfilt
    n = rng.standard_normal(int(SR * d))
    out = np.zeros_like(n)
    # sweep a band-pass up through the noise in chunks
    for i, f in enumerate(np.geomspace(300, 4000, 24)):
        a, b = i * len(n) // 24, (i + 1) * len(n) // 24
        out[a:b] = sosfilt(butter(2, [f * 0.7, f * 1.3], "band", fs=SR, output="sos"), n)[a:b]
    return out * np.sin(np.pi * t_(d) / d) ** 2 * 0.5


def ting(f=2093, d=1.5):
    t = t_(d)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 4) * 0.3


def bell(f=440, d=4.0):
    t = t_(d)
    partials = [(0.5, 1.0), (1.0, 0.8), (1.19, 0.5), (1.56, 0.4), (2.0, 0.3), (2.74, 0.2), (3.0, 0.15)]
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1 + r)) for r, a in partials) * 0.25


def drone(d, f=130.81):  # C3, Sa-Pa drone
    t = t_(d)
    sig = sum(a * np.sin(2 * np.pi * f * r * t + rng.random()) for r, a in [(1, 1), (1.5, .6), (2, .5), (3, .2), (4, .1)])
    return sig * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t)) * 0.04


def place(track, clip, at):
    i = int(at * SR)
    track[i:i + len(clip)] += clip[: len(track) - i]


if __name__ == "__main__":
    for name, fn in [("whoosh", whoosh), ("ting", ting), ("bell", bell)]:
        sf.write(OUT / f"{name}.wav", fn(), SR)
    voice, sr = sf.read(sys.argv[1])
    assert sr == SR
    lead = 1.0  # bell + whoosh before the hook
    mix = np.zeros(len(voice) + int(SR * (lead + 2)))
    mix += drone(len(mix) / SR)
    place(mix, bell(), 0)
    place(mix, whoosh(), lead - 0.5)
    place(mix, voice, lead)
    # tings on line changes: find gaps in voice (>0.5s quiet)
    quiet = np.convolve(np.abs(voice) < 0.01, np.ones(int(SR * 0.5)), "valid") >= SR * 0.5
    edges = np.flatnonzero(np.diff(quiet.astype(int)) == 1) / SR
    for e in edges[:4]:
        place(mix, ting(), lead + e + 0.2)
    mix /= np.abs(mix).max() / 0.9
    sf.write(sys.argv[2], mix, SR)
    print("wrote", sys.argv[2], "tings at", np.round(edges[:4] + lead, 1))
