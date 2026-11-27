#!/usr/bin/env python3
"""Build one Chat Chooses episode, 100% free/offline.

Usage:  python3 pipeline/build.py episodes/ep001          (full build -> episodes/ep001.mp4)
        python3 pipeline/build.py episodes/ep001 --test 1.5,10,20   (only preview frames)

The episode folder must contain:
  script.json  -> {"voice","speed","lines":[{key,text,gap?}],"sfx":[...],"music":bool}
  scene.html   -> SVG/HTML scene with window.render(t) and the __TIMELINE__ placeholder
Produces: voice.wav, timeline.json, sfx.wav, mix.wav, frames/, ../epNNN.mp4, test_*.jpg
"""
import asyncio, json, math, os, re, subprocess, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.expanduser("~/.cache/kokoro")
MODEL_URLS = {
    "kokoro.onnx": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    "voices.bin": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}
FPS = 30
SR = 24000


def ensure_deps():
    try:
        import kokoro_onnx, soundfile  # noqa
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "--break-system-packages", "kokoro-onnx", "soundfile"])
    os.makedirs(MODEL_DIR, exist_ok=True)
    for name, url in MODEL_URLS.items():
        p = os.path.join(MODEL_DIR, name)
        if not os.path.exists(p) or os.path.getsize(p) < 1_000_000:
            subprocess.check_call(["curl", "-sL", "-m", "300", "-o", p, url])


def make_voice(ep, script):
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODEL_DIR, "kokoro.onnx"), os.path.join(MODEL_DIR, "voices.bin"))
    t = 0.25
    parts = [np.zeros(int(SR * 0.25), dtype=np.float32)]
    out = []
    for ln in script["lines"]:
        s, sr = k.create(ln["text"], voice=script.get("voice", "am_michael"), speed=script.get("speed", 1.12), lang="en-us")
        s = s.astype(np.float32)
        d = len(s) / sr
        out.append({"key": ln["key"], "text": ln["text"], "start": round(t, 3), "dur": round(d, 3)})
        gap = ln.get("gap", 0.3)
        parts += [s, np.zeros(int(sr * gap), dtype=np.float32)]
        t += d + gap
    parts.append(np.zeros(int(SR * 1.2), dtype=np.float32))
    a = np.concatenate(parts)
    sf.write(f"{ep}/voice.wav", a, SR)
    tl = {"lines": out, "total": round(len(a) / SR, 3)}
    json.dump(tl, open(f"{ep}/timeline.json", "w"), indent=1)
    return tl


def word_times(tl):
    words = []
    for l in tl["lines"]:
        ws = l["text"].split()
        w = [len(re.sub(r"[^A-Za-z0-9$']", "", x)) + 2 + (4 if re.search(r"[.?!]$", x) else 0)
             + (6 if x.endswith("...") else 0) + (2 if x.endswith(",") else 0) for x in ws]
        tot = sum(w); t = l["start"]
        for x, wi in zip(ws, w):
            words.append((x.lower(), t)); t += l["dur"] * wi / tot
    return words


def make_sfx(ep, script, tl):
    import numpy as np, soundfile as sf
    rng = np.random.default_rng(7)
    N = int(tl["total"] * SR); out = np.zeros(N, np.float32)
    L = {l["key"]: l for l in tl["lines"]}; words = word_times(tl)
    tt = lambda d: np.arange(int(d * SR)) / SR

    def add(sig, t, g=1.0):
        i = max(0, int(t * SR)); j = min(N, i + len(sig))
        if j > i: out[i:j] += sig[: j - i] * g

    def pop(f0=500):
        t = tt(0.12); f = f0 + 1400 * t / 0.12
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)

    def whoosh(d=0.45):
        t = tt(d); n = np.convolve(rng.standard_normal(len(t)), np.ones(30) / 30, "same")
        return n * np.sin(np.pi * t / d) ** 2 * 0.9

    def ding(f=1320):
        t = tt(0.8); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5) * 0.5

    def thud():
        t = tt(0.35); f = 120 * np.exp(-t * 8) + 40
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * 1.2

    def buzz():
        t = tt(0.45); return np.sign(np.sin(2 * np.pi * 140 * t)) * np.exp(-t * 4) * 0.35

    def cash():
        t = tt(0.6); return (np.sin(2 * np.pi * 2093 * t) + np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 7) * 0.35

    gen = {"pop": lambda e: pop(e.get("freq", 500)), "whoosh": lambda e: whoosh(e.get("dur", 0.45)),
           "ding": lambda e: ding(e.get("freq", 1320)), "thud": lambda e: thud(), "buzz": lambda e: buzz(),
           "cash": lambda e: cash()}
    for e in script.get("sfx", []):
        if "at" in e: t = e["at"]
        elif "word" in e:
            m = [t for w, t in words if w.startswith(e["word"].lower())]
            if not m: print("sfx word not found:", e["word"]); continue
            t = m[0] + e.get("offset", 0)
        elif "line" in e:
            l = L[e["line"]]; t = l["start"] + e.get("frac", 0) * l["dur"] + e.get("offset", 0)
        else: continue
        add(gen[e["type"]](e), t, e.get("gain", 0.55))
    if script.get("music", True):  # soft original pluck loop (no copyright)
        def pluck(f, d=0.25):
            t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 12)
        bpm = script.get("bpm", 112); beat = 60 / bpm
        mel = script.get("melody", [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 9, 7, 4, 2]); bass = [0, 0, -5, -3]
        base = script.get("base_freq", 262); t = 0; i = 0
        while t < tl["total"] - 1:
            add(pluck(base * 2 ** (mel[i % len(mel)] / 12)), t, 0.10)
            if i % 2 == 0: add(pluck(base / 2 * 2 ** (bass[(i // 4) % 4] / 12), 0.4), t, 0.16)
            t += beat / 2; i += 1
    out = out / max(1, np.abs(out).max() * 1.05)
    sf.write(f"{ep}/sfx.wav", out, SR)


async def render(ep, tl, mode, times=None):
    from playwright.async_api import async_playwright
    html = open(f"{ep}/scene.html").read().replace("__TIMELINE__", json.dumps(tl))
    open(f"{ep}/_built.html", "w").write(html)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file://" + os.path.abspath(f"{ep}/_built.html")); await pg.wait_for_timeout(500)
        if mode == "test":
            for t in times:
                await pg.evaluate(f"render({t})")
                await pg.screenshot(path=f"{ep}/test_{t:05.1f}.jpg", type="jpeg", quality=80)
        else:
            os.makedirs(f"{ep}/frames", exist_ok=True)
            n = int(tl["total"] * FPS)
            for i in range(n):
                await pg.evaluate(f"render({i / FPS})")
                await pg.screenshot(path=f"{ep}/frames/{i:05d}.jpg", type="jpeg", quality=92)
        await b.close()
        if errs: print("JS ERRORS:", errs)


def main():
    ep = sys.argv[1].rstrip("/")
    script = json.load(open(f"{ep}/script.json"))
    ensure_deps()
    tl = json.load(open(f"{ep}/timeline.json")) if os.path.exists(f"{ep}/timeline.json") and "--reuse-voice" in sys.argv else make_voice(ep, script)
    if "--test" in sys.argv:
        times = [float(x) for x in sys.argv[sys.argv.index("--test") + 1].split(",")]
        asyncio.run(render(ep, tl, "test", times))
        print("timeline total", tl["total"]); return
    make_sfx(ep, script, tl)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/voice.wav", "-i", f"{ep}/sfx.wav", "-filter_complex",
                           "[0]volume=1.0[v];[1]volume=0.55[s];[v][s]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]",
                           "-map", "[a]", "-ar", "44100", f"{ep}/mix.wav"])
    subprocess.call(["rm", "-rf", f"{ep}/frames"])
    asyncio.run(render(ep, tl, "full"))
    outp = f"{ep}.mp4"
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{ep}/frames/%05d.jpg", "-i", f"{ep}/mix.wav",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                           "-shortest", "-movflags", "+faststart", outp])
    subprocess.call(["rm", "-rf", f"{ep}/frames"])
    print("built", outp, "duration", tl["total"])


if __name__ == "__main__":
    main()
