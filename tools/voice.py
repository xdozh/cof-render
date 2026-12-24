"""Render episodes' narration with Parler Divya. The model loads once for all episodes given.
Writes <ep>/audio/line_NN.wav and <ep>/timing.json (line start/end + proportional word times).
Usage: python voice.py episodes/ep001.json [episodes/ep002.json ...]
"""
import json, os, re, sys
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

REPO = "ai4bharat/indic-parler-tts"
DESC = {
    "default": "Divya's voice is warm, calm and expressive, speaking at a slightly slow, clear pace with very clear audio and no background noise.",
    "shloka": "Divya's voice is slow, reverent and melodic, chanting with deep devotion, with very clear audio and no background noise.",
}
GAP = 0.35  # seconds of silence between lines
DEV = "cuda" if torch.cuda.is_available() else "cpu"  # GPU on Kaggle/Colab, CPU on the Mac (MPS is slower)
ONLY = os.environ.get("FACTORY_ONLY")  # render just this line index (used by modal_voice.py fan-out)
BUILD = Path(os.environ.get("FACTORY_BUILD", Path(__file__).parent / "build"))
_m = {}


def model():
    if not _m:  # load lazily, once per process
        m = ParlerTTSForConditionalGeneration.from_pretrained(REPO, torch_dtype=torch.float16 if DEV == "cuda" else torch.float32).to(DEV)
        _m.update(model=m, tok=AutoTokenizer.from_pretrained(REPO),
                  dtok=AutoTokenizer.from_pretrained(m.config.text_encoder._name_or_path), sr=m.config.sampling_rate)
    return _m


def desc(line):
    if line["scene"] == "shloka":
        return DESC["shloka"]
    if line.get("emotion"):
        return f"Divya's voice is {line['emotion']}, expressive, at a slightly slow, clear pace, with very clear audio and no background noise."
    return DESC["default"]


def render(ep_path):
    ep = json.loads(Path(ep_path).read_text())
    out = BUILD / ep["id"]
    (out / "audio").mkdir(parents=True, exist_ok=True)
    files = [out / "audio" / f"line_{i:02d}.wav" for i in range(len(ep["lines"]))]
    todo = [i for i, f in enumerate(files) if not f.exists()]  # resumable
    if ONLY is not None:
        todo = [i for i in todo if i == int(ONLY)]
    # GPU: batch all lines in one generate. CPU: batching measured slower than one-by-one (2026-12-23), so batch=1.
    B = max(1, len(todo)) if DEV == "cuda" else 1
    for b in range(0, len(todo), B):
        M = model()
        group = todo[b:b + B]
        d = M["dtok"]([desc(ep["lines"][i]) for i in group], return_tensors="pt", padding=True).to(DEV)
        p = M["tok"]([ep["lines"][i]["tts"] for i in group], return_tensors="pt", padding=True).to(DEV)
        torch.manual_seed(0)
        with torch.no_grad():
            g = M["model"].generate(input_ids=d.input_ids, attention_mask=d.attention_mask,
                                    prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask,
                                    return_dict_in_generate=True)
        for k, i in enumerate(group):
            a = g.sequences[k, : g.audios_length[k]].float().cpu().numpy().squeeze()
            # trim leading/trailing near-silence so captions line up
            idx = np.flatnonzero(np.abs(a) > 0.01)
            a = a[max(0, idx[0] - int(0.05 * M["sr"])): idx[-1] + int(0.1 * M["sr"])] if len(idx) else a
            sf.write(files[i], a, M["sr"])
        print(f"{ep['id']} lines {group} done", flush=True)
    if ONLY is not None:
        return

    sr = sf.info(files[0]).samplerate
    timing, t = [], 0.0
    for i, line in enumerate(ep["lines"]):
        dur = sf.info(files[i]).duration
        # ponytail: word times proportional to word length within the line; use Whisper alignment if captions drift
        words = line["caption"].split()
        weights = np.array([len(re.sub(r"\W", "", w)) + 1 for w in words], float)
        edges = t + np.concatenate([[0], np.cumsum(weights) / weights.sum()]) * dur if words else [t]
        timing.append({"start": t, "end": t + dur, "file": files[i].name,
                       "words": [{"w": w, "start": float(edges[k]), "end": float(edges[k + 1])} for k, w in enumerate(words)]})
        t += dur + GAP
    (out / "timing.json").write_text(json.dumps({"sr": sr, "gap": GAP, "total": t, "lines": timing}, ensure_ascii=False, indent=1))
    print(ep["id"], "total", round(t, 1), "s", flush=True)


if __name__ == "__main__":
    for path in sys.argv[1:]:
        render(path)
