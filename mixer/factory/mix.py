"""Mix narration + SFX for an episode and write Remotion props.
SFX rules (user-approved): ding on each highlighted caption word, temple bell at start and at shloka,
very quiet drone under everything (~-30 dB), whoosh only on intro + scene changes into a new section.
Usage: python mix.py ep001
"""
import json, sys, shutil
from pathlib import Path
import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "voice"))
import sfx  # whoosh, ting, bell, drone, place

ROOT = Path(__file__).resolve().parent
ep_id = sys.argv[1]
ep_file = ROOT / "episodes" / f"{ep_id}.json"
ep = json.loads((ep_file if ep_file.exists() else ROOT / "episodes" / "out" / f"{ep_id}.json").read_text())
build = ROOT / "build" / ep_id
tm = json.loads((build / "timing.json").read_text())
SR = sfx.SR = tm["sr"]  # synthesize SFX at narration rate
LEAD, TAIL = 1.0, 1.5

voice = np.zeros(int((tm["total"] + LEAD + TAIL) * SR))
for ln in tm["lines"]:
    a, _ = sf.read(build / "audio" / ln["file"])
    sfx.place(voice, a, LEAD + ln["start"])

fx = np.zeros_like(voice)
sfx.place(fx, sfx.bell() * 0.9, 0.0)
sfx.place(fx, sfx.whoosh() * 0.6, LEAD - 0.55)
prev_scene = None
for src, ln in zip(ep["lines"], tm["lines"]):
    s = LEAD + ln["start"]
    if src["scene"] == "shloka":
        sfx.place(fx, sfx.bell(f=330) * 1.0, s - 0.3)
    elif prev_scene and src["scene"] != prev_scene and (src["scene"] in ("battlefield", "point1", "save") or src.get("point") == 1 or src.get("cta") == "save"):
        sfx.place(fx, sfx.whoosh(0.45) * 0.35, s - 0.4)
    prev_scene = src["scene"]
    hl = {p.lower() for h in src["highlight"] for p in h.split()}
    # user: dings only "when needed" -> only lines the script marks "ding": true, one soft ding, slightly varied pitch
    if src.get("ding"):
        w = next((w for w in ln["words"] if "".join(ch for ch in w["w"] if ch.isalpha()).lower() in hl), ln["words"][0])
        sfx.place(fx, sfx.ting(f=float(np.random.default_rng(len(w["w"])).choice([1760, 1976, 2093, 2349]))) * 0.15, LEAD + w["start"])

drone = sfx.drone(len(voice) / SR)
drone = np.pad(drone, (0, max(0, len(voice) - len(drone))))[:len(voice)]  # rounding can leave it 1 sample short
drone *= 0.6  # sits ~30 dB under the voice
mix = voice + fx + drone
mix /= np.abs(mix).max() / 0.89

pub = ROOT / "remotion" / "public" / ep_id
pub.mkdir(parents=True, exist_ok=True)
sf.write(pub / "mix.wav", mix.astype(np.float32), SR)

# a line's own "deity" overrides the episode deity; deity_set tells themed scenes (kailash, ocean...) to honor it
V3 = ("point", "cta", "cast", "props", "action", "time", "camera")
lines = [{"deity": src.get("deity") or ep.get("deity", "krishna"), "deity_set": bool(src.get("deity")),
          **{k: src.get(k) for k in ("scene", "header", "caption", "devanagari", "highlight")},
          **{k: src[k] for k in V3 if src.get(k) is not None}, **{k: ln[k] for k in ("start", "end", "words")}}
         for src, ln in zip(ep["lines"], tm["lines"])]
(build / "props.json").write_text(json.dumps({"total": tm["total"] + LEAD, "audio": f"{ep_id}/mix.wav", "lines": lines}, ensure_ascii=False))
print("mix", round(len(mix) / SR, 1), "s ->", pub / "mix.wav")
