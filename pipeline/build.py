#!/usr/bin/env python3
"""Build one Chat Chooses episode, 100% free/offline.

Usage:  python3 pipeline/build.py episodes/ep001                 (full build -> episodes/ep001.mp4)
        python3 pipeline/build.py episodes/ep001 --test 1,10,20  (voice + preview frames only)
        add --reuse-voice to keep the existing voice.wav/timeline.json

Episode folder:
  script.json -> {"voices":{"narrator":"am_michael","kevin":"am_puck","mom":"af_heart"},
                  "speeds":{"narrator":1.12,"kevin":1.18}, "lines":[{key,text,speaker?,gap?}],
                  "sfx":[...], "music":{"style":"bounce"|"tension"|"triumph"|"none","bpm":..,"stops":[[t0,t1],..]}}
  scene.html  -> v2: defines window.EP and loads ../../lib/engine.js (see lib/engine.js header)
                 v1 (legacy ep000): its own window.render(t) with the __TIMELINE__ placeholder
"""
import asyncio, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.expanduser("~/.cache/kokoro")
MODEL_URLS = {
    "kokoro.onnx": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    "voices.bin": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}
FPS = 30
SR = 24000
DEFAULT_VOICES = {"narrator": "am_michael", "kevin": "am_puck", "mom": "af_heart"}
DEFAULT_SPEEDS = {"narrator": 1.12, "kevin": 1.15, "mom": 1.05}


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


def word_times(lines):
    words = []
    for l in lines:
        ws = l["text"].split()
        w = [len(re.sub(r"[^A-Za-z0-9$']", "", x)) + 2 + (4 if re.search(r"[.?!]$", x) else 0)
             + (6 if x.endswith("...") else 0) + (2 if x.endswith(",") else 0) for x in ws]
        tot = sum(w); t = l["start"]
        for x, wi in zip(ws, w):
            d = l["dur"] * wi / tot
            words.append({"w": x, "t0": round(t, 3), "t1": round(t + d, 3), "line": l["key"], "speaker": l.get("speaker", "narrator")})
            t += d
    return words


def make_voice(ep, script):
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODEL_DIR, "kokoro.onnx"), os.path.join(MODEL_DIR, "voices.bin"))
    voices = dict(DEFAULT_VOICES, **script.get("voices", {}))
    speeds = dict(DEFAULT_SPEEDS, **script.get("speeds", {}))
    if "voice" in script: voices["narrator"] = script["voice"]
    if "speed" in script: speeds["narrator"] = script["speed"]
    t = 0.25
    track = [np.zeros(int(SR * 0.25), dtype=np.float32)]
    spk_tracks = {}
    out = []
    for ln in script["lines"]:
        spk = ln.get("speaker", "narrator")
        s, sr = k.create(ln["text"], voice=voices.get(spk, voices["narrator"]), speed=speeds.get(spk, 1.12), lang="en-us")
        s = s.astype(np.float32)
        if ln.get("gain"): s *= ln["gain"]
        d = len(s) / sr
        out.append({"key": ln["key"], "text": ln["text"], "speaker": spk, "start": round(t, 3), "dur": round(d, 3)})
        gap = ln.get("gap", 0.25)
        pre = sum(len(x) for x in track)
        track += [s, np.zeros(int(sr * gap), dtype=np.float32)]
        spk_tracks.setdefault(spk, []).append((pre, s))
        t += d + gap
    track.append(np.zeros(int(SR * 1.5), dtype=np.float32))
    a = np.concatenate(track)
    sf.write(f"{ep}/voice.wav", a, SR)
    # per-speaker mouth envelope per frame (0..1)
    n_frames = int(len(a) / SR * FPS) + 1
    env = {}
    for spk, segs in spk_tracks.items():
        e = np.zeros(n_frames)
        for pre, s in segs:
            hop = SR // FPS
            for i in range(0, len(s), hop):
                fi = (pre + i) // hop
                if fi < n_frames: e[fi] = float(np.sqrt(np.mean(s[i:i + hop] ** 2)) if len(s[i:i + hop]) else 0)
        if e.max() > 0: e = np.clip(e / (np.percentile(e[e > 0], 90) + 1e-6), 0, 1)
        env[spk] = [round(float(x), 2) for x in e]
    tl = {"lines": out, "total": round(len(a) / SR, 3), "fps": FPS}
    tl["words"] = word_times(out)
    tl["env"] = env
    json.dump(tl, open(f"{ep}/timeline.json", "w"))
    return tl


# ---------------- music & sfx (all synthesized, no copyright) ----------------
def synth_music(total, style, bpm, stops, voice_env, rng):
    import numpy as np
    N = int(total * SR); out = np.zeros(N, np.float32)
    beat = 60 / bpm
    tt = lambda d: np.arange(int(d * SR)) / SR

    def add(sig, t, g):
        i = int(t * SR); j = min(N, i + len(sig))
        if 0 <= i < N: out[i:j] += sig[: j - i] * g
    def kick():
        t = tt(0.25); f = 110 * np.exp(-t * 18) + 45
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    def snare():
        t = tt(0.2); n = rng.standard_normal(len(t)); n = n - np.convolve(n, np.ones(6) / 6, "same")
        return (n * 0.7 + 0.4 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)
    def hat(o=False):
        t = tt(0.12 if o else 0.04); n = rng.standard_normal(len(t)); n = n - np.convolve(n, np.ones(3) / 3, "same")
        return n * np.exp(-t * (25 if o else 90)) * 0.5
    def tone(f, d, kind="pluck"):
        t = tt(d)
        if kind == "pluck": return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 9)
        if kind == "bass": return (np.sin(2 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t))) * np.exp(-t * 4) * 0.8
        if kind == "square": return np.sign(np.sin(2 * np.pi * f * t)) * 0.5 * np.exp(-t * 6)
        if kind == "pad": return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.005 * t)) * np.minimum(1, t * 6) * np.exp(-t * 1.2)
    S = {
        "bounce": dict(prog=[0, 5, 7, 5], scale=[0, 2, 4, 7, 9], root=196, mel=[4, 2, 0, 2, 4, 4, 7, -1, 2, 2, 4, 7, 9, 7, 4, -1], swing=0.1),
        "tension": dict(prog=[0, 0, 3, 1], scale=[0, 3, 5, 7, 10], root=146.8, mel=[0, -1, 3, -1, 5, 3, -1, 0, 7, -1, 5, 3, 0, -1, -1, -1], swing=0),
        "chip": dict(prog=[0, 8, 3, 10], scale=[0, 3, 5, 7, 10], root=220, mel=[0, 7, 12, 7, 3, 7, 12, 15, 0, 7, 10, 7, 3, 5, 7, 10], swing=0, lead="square"),
        "triumph": dict(prog=[0, 5, 9, 7], scale=[0, 2, 4, 7, 9, 12], root=220, mel=[0, 4, 7, 12, 9, 7, 4, 7, 9, 12, 14, 12, 9, 7, 4, 2], swing=0.05),
    }[style]
    t = 0; step = 0
    while t < total - 0.5:
        bar = step // 8; pos = step % 8
        stopped = any(a <= t < b for a, b in stops)
        if not stopped:
            chord = S["prog"][bar % len(S["prog"])]
            if pos in (0, 4) or (style == "bounce" and pos == 3): add(kick(), t, 0.9)
            if pos in (2, 6): add(snare(), t, 0.55 if style != "tension" else 0.35)
            add(hat(pos % 2 == 1), t + (S["swing"] * beat / 2 if pos % 2 else 0), 0.18)
            if pos % 2 == 0: add(tone(S["root"] / 2 * 2 ** (chord / 12), beat * 0.9, "bass"), t, 0.32)
            if pos == 0:
                for iv in (0, 4 if style != "tension" else 3, 7): add(tone(S["root"] * 2 ** ((chord + iv) / 12), beat * 4, "pad"), t, 0.06)
            m = S["mel"][step % len(S["mel"])]
            if m >= 0: add(tone(S["root"] * 2 * 2 ** ((m + (chord if S.get("lead") else 0)) / 12), beat * 0.45, S.get("lead", "pluck")), t, 0.07 if S.get("lead") else 0.10)
        t += beat / 2; step += 1
    # sidechain-style ducking under any voice
    if voice_env is not None:
        import numpy as np
        hop = SR // FPS
        g = np.repeat(1 - 0.55 * np.clip(voice_env * 1.5, 0, 1), hop)[:N]
        g = np.convolve(np.pad(g, (0, max(0, N - len(g))), constant_values=1), np.ones(2400) / 2400, "same")[:N]
        out *= g
    return out


def make_audio(ep, script, tl):
    import numpy as np, soundfile as sf
    rng = np.random.default_rng(7)
    N = int(tl["total"] * SR); fx = np.zeros(N, np.float32)
    L = {l["key"]: l for l in tl["lines"]}; words = tl["words"]
    tt = lambda d: np.arange(int(d * SR)) / SR
    def add(sig, t, g=1.0):
        i = max(0, int(t * SR)); j = min(N, i + len(sig))
        if j > i: fx[i:j] += sig[: j - i] * g
    def pop(f0=500):
        t = tt(0.12); f = f0 + 1400 * t / 0.12; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)
    def whoosh(d=0.45):
        t = tt(d); n = np.convolve(rng.standard_normal(len(t)), np.ones(30) / 30, "same"); return n * np.sin(np.pi * t / d) ** 2 * 0.9
    def ding(f=1320):
        t = tt(0.8); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 5) * 0.5
    def thud():
        t = tt(0.35); f = 120 * np.exp(-t * 8) + 40; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * 1.2
    def buzz():
        t = tt(0.45); return np.sign(np.sin(2 * np.pi * 140 * t)) * np.exp(-t * 4) * 0.35
    def cash():
        t = tt(0.6); return (np.sin(2 * np.pi * 2093 * t) + np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 7) * 0.35
    def splash(d=1.2):
        t = tt(d); n = rng.standard_normal(len(t)); n = n - np.convolve(n, np.ones(4) / 4, "same"); return n * np.minimum(1, t * 8) * np.exp(-t * 1.5) * 0.4
    def scream(): # cartoon "boing"
        t = tt(0.5); f = 300 + 500 * np.sin(t * 30) * np.exp(-t * 4); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.4
    def riser(d=1.0):
        t = tt(d); f = 200 + 1600 * (t / d) ** 2; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + np.convolve(rng.standard_normal(len(t)), np.ones(20) / 20, "same") * 0.5) * (t / d)
    def record(): # record scratch
        t = tt(0.35); f = 900 * np.exp(-t * 6) + 80; return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 6) * 0.3
    def glitch(d=0.4):
        t = tt(d); n = rng.standard_normal(len(t)); g = (np.sin(2 * np.pi * 30 * t) > 0).astype(float)
        sq = np.sign(np.sin(2 * np.pi * (300 + 900 * rng.random()) * t))
        return (n * 0.4 * g + sq * 0.3 * (1 - g)) * np.exp(-t * 3)
    def coin():
        a = np.sign(np.sin(2 * np.pi * 988 * tt(0.07))) * 0.3; b = np.sign(np.sin(2 * np.pi * 1319 * tt(0.35))) * 0.3 * np.exp(-tt(0.35) * 8)
        return np.concatenate([a, b])
    def levelup():
        return np.concatenate([np.sign(np.sin(2 * np.pi * f * tt(0.09))) * 0.28 for f in (523, 659, 784, 1047, 784, 1047, 1319)] + [np.sign(np.sin(2 * np.pi * 1568 * tt(0.4))) * 0.28 * np.exp(-tt(0.4) * 5)])
    def error():
        return np.concatenate([np.sign(np.sin(2 * np.pi * f * tt(0.16))) * 0.3 for f in (330, 220)])
    def ticks(d=2.0):
        out = np.zeros(int(d * SR)); tm = 0.0; gap = 0.05
        while tm < d - 0.05:
            c = np.sin(2 * np.pi * 2400 * tt(0.02)) * np.exp(-tt(0.02) * 200); i = int(tm * SR); out[i:i + len(c)] += c[: len(out) - i]
            tm += gap; gap *= 1.11
        return out * 0.8
    def alert(d=1.6):
        t = tt(d); f = np.where((t * 4).astype(int) % 2 == 0, 853.0, 960.0)
        return (np.sin(2 * np.pi * 853 * t) + np.sin(2 * np.pi * 960 * t)) * 0.18 * (np.sin(2 * np.pi * 2 * t) > -0.2)
    def heartbeat(d=2.0):
        out = np.zeros(int(d * SR)); tm = 0.0
        while tm < d - 0.3:
            for off, g in ((0, 1.0), (0.18, 0.7)):
                b = np.sin(2 * np.pi * 55 * tt(0.15)) * np.exp(-tt(0.15) * 25) * g; i = int((tm + off) * SR); out[i:i + len(b)] += b[: len(out) - i]
            tm += 0.75
        return out * 0.9
    def notify():
        return np.concatenate([np.sin(2 * np.pi * 1320 * tt(0.08)) * 0.3, np.sin(2 * np.pi * 1760 * tt(0.18)) * 0.3 * np.exp(-tt(0.18) * 12)])
    # --- drama kit (2026-12-15): stings instead of a music loop ---
    def lp(x, k=40): return np.convolve(x, np.ones(k) / k, "same")
    def sting(d=2.2, root=55.0, minor=True):  # orchestral "dun-dun" hit: low brass/strings chord + boom
        t = tt(d); env = np.minimum(1, t / 0.02) * np.exp(-t * 1.6)
        ch = [1, 1.5, 2, (2.378 if minor else 2.52), 3, 4]
        s = sum(np.sign(np.sin(2 * np.pi * root * r * t + i)) * (0.5 if r < 2 else 0.3) for i, r in enumerate(ch))
        s = lp(s, 18) + np.sin(2 * np.pi * (60 * np.exp(-t * 3) + 30) * t) * np.exp(-t * 4) * 1.5
        return s * env * 0.35
    def pad(d=4.0, root=110.0):  # low string pad, slow swell, minor
        t = tt(d); env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 0.8)
        s = sum(np.sin(2 * np.pi * root * r * t + 0.3 * np.sin(2 * np.pi * 5 * t)) * a for r, a in ((1, 0.5), (1.189, 0.35), (1.498, 0.35), (2, 0.2), (0.5, 0.4)))
        return s * env * 0.25
    def murmur(d=3.0):  # crowd ambience
        t = tt(d); n = lp(rng.standard_normal(len(t)), 25) - lp(rng.standard_normal(len(t)), 120)
        am = 0.6 + 0.4 * np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 0.7 * t)
        return n * am * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4) * 1.2
    def gasp():  # crowd gasp: noise swell that stops
        t = tt(0.7); n = lp(rng.standard_normal(len(t)), 6) - lp(rng.standard_normal(len(t)), 60)
        return n * np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.2) * 9) * 1.4
    def clink():  # glass
        t = tt(0.6); return sum(np.sin(2 * np.pi * f * t) for f in (2637, 3520, 4186)) * np.exp(-t * 9) * 0.25
    def hush():  # sub drop + silence feel
        t = tt(1.2); return np.sin(2 * np.pi * (80 * np.exp(-t * 2) + 25) * t) * np.exp(-t * 2.5) * 0.9
    def shutter():
        n = rng.standard_normal(int(0.06 * SR)) * np.exp(-tt(0.06) * 60); return np.concatenate([n, np.zeros(int(0.05 * SR)), n * 0.8]) * 0.6
    def rip(d=0.55):  # paper tearing: crackly band noise with fast grain bursts
        t = tt(d); n = rng.standard_normal(len(t)); n = n - lp(n, 8)
        grain = (rng.random(len(t)) < 0.004).astype(float); grain = np.convolve(grain, np.exp(-np.arange(int(0.01 * SR)) / (0.002 * SR)), "same")
        return (n * 0.5 + grain * rng.standard_normal(len(t)) * 2.0) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * 0.9
    def drone(d=3.0):
        t = tt(d); return (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 58 * t)) * 0.3 * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
    gen = {"alert": lambda e: alert(e.get("dur", 1.6)), "heartbeat": lambda e: heartbeat(e.get("dur", 2.0)), "notify": lambda e: notify(), "shutter": lambda e: shutter(), "drone": lambda e: drone(e.get("dur", 3.0)),
           "glitch": lambda e: glitch(e.get("dur", 0.4)), "coin": lambda e: coin(), "levelup": lambda e: levelup(), "error": lambda e: error(), "ticks": lambda e: ticks(e.get("dur", 2.0)),
           "pop": lambda e: pop(e.get("freq", 500)), "whoosh": lambda e: whoosh(e.get("dur", 0.45)), "ding": lambda e: ding(e.get("freq", 1320)),
           "thud": lambda e: thud(), "buzz": lambda e: buzz(), "cash": lambda e: cash(), "splash": lambda e: splash(e.get("dur", 1.2)),
           "boing": lambda e: scream(), "riser": lambda e: riser(e.get("dur", 1.0)), "scratch": lambda e: record(),
           "sting": lambda e: sting(e.get("dur", 2.2), e.get("root", 55.0), e.get("minor", True)), "pad": lambda e: pad(e.get("dur", 4.0), e.get("root", 110.0)),
           "murmur": lambda e: murmur(e.get("dur", 3.0)), "gasp": lambda e: gasp(), "clink": lambda e: clink(), "hush": lambda e: hush(), "rip": lambda e: rip(e.get("dur", 0.55))}
    for e in script.get("sfx", []):
        if "at" in e: t = e["at"]
        elif "word" in e:
            m = [w["t0"] for w in words if re.sub(r"[^a-z0-9']", "", w["w"].lower()).startswith(e["word"].lower().strip(".,!?"))]
            if not m: print("sfx word not found:", e["word"]); continue
            t = m[e.get("nth", 0)] + e.get("offset", 0)
        elif "line" in e:
            l = L[e["line"]]; t = l["start"] + e.get("frac", 0) * l["dur"] + e.get("offset", 0)
        else: continue
        add(gen[e["type"]](e), t, e.get("gain", 0.55))
    fx = fx / max(1, np.abs(fx).max() * 1.05)
    sf.write(f"{ep}/sfx.wav", fx, SR)
    mus = script.get("music", {"style": "bounce"})
    if mus is True: mus = {"style": "bounce"}
    if mus and mus.get("style", "none") != "none":
        venv = None
        if tl.get("env"):
            arrs = [np.array(v) for v in tl["env"].values()]; n = max(len(a) for a in arrs)
            venv = np.zeros(n)
            for a in arrs: venv[: len(a)] = np.maximum(venv[: len(a)], a)
        m = synth_music(tl["total"], mus.get("style", "bounce"), mus.get("bpm", {"bounce": 112, "tension": 92, "triumph": 120, "chip": 132}[mus.get("style", "bounce")]), mus.get("stops", []), venv, rng)
        m = m / max(1e-6, np.abs(m).max()) * 0.9
        sf.write(f"{ep}/music.wav", m, SR)
    else:
        sf.write(f"{ep}/music.wav", np.zeros(N, np.float32), SR)


async def render(ep, tl, mode, times=None):
    from playwright.async_api import async_playwright
    html = open(f"{ep}/scene.html").read()
    if "__TIMELINE__" in html: html = html.replace("__TIMELINE__", json.dumps(tl))
    else: html = html.replace("</head>", f"<script>window.TL={json.dumps(tl)};</script></head>", 1)
    open(f"{ep}/_built.html", "w").write(html)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file://" + os.path.abspath(f"{ep}/_built.html")); await pg.wait_for_timeout(600)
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
        if errs: print("JS ERRORS:", errs[:5])


def main():
    ep = sys.argv[1].rstrip("/")
    script = json.load(open(f"{ep}/script.json"))
    ensure_deps()
    if "--reuse-voice" in sys.argv and os.path.exists(f"{ep}/timeline.json"):
        tl = json.load(open(f"{ep}/timeline.json"))
    else:
        tl = make_voice(ep, script)
    if "--test" in sys.argv:
        times = [float(x) for x in sys.argv[sys.argv.index("--test") + 1].split(",")]
        asyncio.run(render(ep, tl, "test", times))
        print("timeline total", tl["total"]); return
    make_audio(ep, script, tl)
    mg = script.get("music_gain", 0.22)
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/voice.wav", "-i", f"{ep}/sfx.wav", "-i", f"{ep}/music.wav", "-filter_complex",
                           f"[0]volume=1.0[v];[1]volume=0.5[s];[2]volume={mg}[m];[v][s][m]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]",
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
