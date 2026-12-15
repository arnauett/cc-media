#!/usr/bin/env python3
"""CHAT BATTLE: physics fight between N teams in a circular arena, 100% free/offline.

Usage: python3 pipeline/battle.py episodes/b001            (reads battle.json, writes episodes/b001.mp4)
       python3 pipeline/battle.py episodes/b001 --search   (only prints the most dramatic seeds)
       python3 pipeline/battle.py episodes/b001 --frames 1,5,12   (preview jpgs only)

battle.json: {"title": ["FOOD", "FIGHT"], "teams": [{"name": "PIZZA", "color": "#ff5a3c"}, ...],
              "seed": 7, "ask": "PICK ONE IN 3 SECONDS", "next": "WHO FIGHTS NEXT?", "badge": "BATTLE #1"}
No background music: every sound comes from the fight (each hit plays the next note of a rising scale).
"""
import json, math, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, SR = 1080, 1920, 30, 44100
CX, CY, AR = 540, 1080, 440            # arena center and radius
BR = 92                                # ball radius
INTRO, OUTRO = 3.2, 3.0                # seconds of countdown and of winner screen
FONT = os.path.join(ROOT, 'fonts', 'LuckiestGuy-Regular.ttf')
FONT2 = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'


def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---------------------------------------------------------------- simulation
def simulate(n, seed, max_t=40.0):
    rnd = random.Random(seed)
    balls = []
    for i in range(n):
        a = 2 * math.pi * i / n + math.pi / 4
        sp = 640
        d = rnd.uniform(0, 2 * math.pi)
        balls.append({'x': CX + math.cos(a) * 230, 'y': CY + math.sin(a) * 230, 'vx': math.cos(d) * sp, 'vy': math.sin(d) * sp,
                      'hp': 100.0, 'alive': True, 'dead_t': None})
    frames, events = [], []
    dt, sub = 1 / FPS, 8
    t = 0.0
    while t < max_t:
        alive = [b for b in balls if b['alive']]
        speed = 640 + 110 * (n - len(alive))           # fewer balls = faster
        for _ in range(sub):
            h = dt / sub
            for b in alive:
                b['x'] += b['vx'] * h; b['y'] += b['vy'] * h
                dx, dy = b['x'] - CX, b['y'] - CY; dist = math.hypot(dx, dy)
                if dist > AR - BR:
                    nx, ny = dx / dist, dy / dist
                    dot = b['vx'] * nx + b['vy'] * ny
                    if dot > 0:
                        b['vx'] -= 2 * dot * nx; b['vy'] -= 2 * dot * ny
                        ang = rnd.uniform(-0.25, 0.25); c, s = math.cos(ang), math.sin(ang)
                        b['vx'], b['vy'] = b['vx'] * c - b['vy'] * s, b['vx'] * s + b['vy'] * c
                        events.append({'t': t, 'type': 'wall', 'i': balls.index(b)})
                    b['x'], b['y'] = CX + nx * (AR - BR), CY + ny * (AR - BR)
            for i in range(len(alive)):
                for j in range(i + 1, len(alive)):
                    a, b = alive[i], alive[j]
                    dx, dy = b['x'] - a['x'], b['y'] - a['y']; dist = math.hypot(dx, dy)
                    if dist < 2 * BR and dist > 0:
                        nx, ny = dx / dist, dy / dist
                        va = a['vx'] * nx + a['vy'] * ny; vb = b['vx'] * nx + b['vy'] * ny
                        if va - vb > 0:
                            # the ball hitting harder along the normal is the attacker
                            atk, dfn = (a, b) if va > -vb else (b, a)
                            crit = rnd.random() < 0.12
                            dmg = rnd.uniform(7, 13) * (2.2 if crit else 1)
                            dfn['hp'] = max(0.0, dfn['hp'] - dmg)
                            events.append({'t': t, 'type': 'hit', 'atk': balls.index(atk), 'dfn': balls.index(dfn), 'dmg': round(dmg), 'crit': crit,
                                           'x': (a['x'] + b['x']) / 2, 'y': (a['y'] + b['y']) / 2})
                            a['vx'] -= (va - vb) * nx; a['vy'] -= (va - vb) * ny
                            b['vx'] += (va - vb) * nx; b['vy'] += (va - vb) * ny
                            if dfn['hp'] <= 0 and dfn['alive']:
                                dfn['alive'] = False; dfn['dead_t'] = t
                                events.append({'t': t, 'type': 'pop', 'i': balls.index(dfn), 'x': dfn['x'], 'y': dfn['y']})
                        overlap = 2 * BR - dist
                        a['x'] -= nx * overlap / 2; a['y'] -= ny * overlap / 2; b['x'] += nx * overlap / 2; b['y'] += ny * overlap / 2
                alive = [b for b in balls if b['alive']]
            for b in alive:                             # keep constant speed (arcade feel)
                v = math.hypot(b['vx'], b['vy']) or 1
                b['vx'] *= speed / v; b['vy'] *= speed / v
        t += dt
        frames.append([(b['x'], b['y'], b['hp'], b['alive']) for b in balls])
        if len([b for b in balls if b['alive']]) <= 1:
            break
    winner = [i for i, b in enumerate(balls) if b['alive']]
    return {'frames': frames, 'events': events, 'dur': t, 'winner': winner[0] if winner else None}


def drama(sim, n):
    if sim['winner'] is None: return -1e9
    # lead changes by HP rank, close finish, spaced eliminations
    lead, changes = None, 0
    for f in sim['frames'][::3]:
        alive = [(hp, i) for i, (_, _, hp, al) in enumerate(f) if al]
        top = max(alive)[1]
        if top != lead: changes += 1; lead = top
    final_hp = sim['frames'][-1][sim['winner']][2]
    deaths = sorted(e['t'] for e in sim['events'] if e['type'] == 'pop')
    gaps = [b - a for a, b in zip([0] + deaths, deaths)]
    d = sim['dur']
    score = changes * 2 - final_hp * 0.25 + min(gaps) * 1.5
    if not (15 <= d <= 24): score -= 50
    return score


# ---------------------------------------------------------------- audio
def render_audio(sim, cfg, total, path):
    rng = np.random.default_rng(1)
    out = np.zeros(int(total * SR) + SR)
    def add(sig, t, g=1.0):
        i = int(t * SR); out[i:i + len(sig)] += sig[:max(0, len(out) - i)] * g
    def pluck(freq, dur=0.5, bright=0.5):
        n = int(SR / freq); buf = rng.uniform(-1, 1, n); res = np.zeros(int(dur * SR))
        for k in range(len(res)):
            res[k] = buf[k % n]; buf[k % n] = 0.996 * 0.5 * (buf[k % n] + buf[(k + 1) % n])
        return res * np.exp(-np.linspace(0, 6, len(res)))
    def tone(freq, dur, kind='sine', g=1.0):
        tt = np.arange(int(dur * SR)) / SR
        s = np.sin(2 * np.pi * freq * tt) if kind == 'sine' else np.sign(np.sin(2 * np.pi * freq * tt)) * 0.4
        return s * np.exp(-tt * 8) * g
    def thump(): tt = np.arange(int(0.18 * SR)) / SR; return np.sin(2 * np.pi * (90 - 200 * tt) * tt) * np.exp(-tt * 22)
    def noise(dur, decay=10): tt = np.arange(int(dur * SR)) / SR; return rng.uniform(-1, 1, len(tt)) * np.exp(-tt * decay)
    scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36]   # major pentatonic, 3 octaves
    base = 220.0
    # countdown beeps
    for k, tt in enumerate([INTRO - 3.0, INTRO - 2.0, INTRO - 1.0]):
        if tt >= 0: add(tone(660, 0.25, 'square'), tt, 0.35)
    add(tone(1320, 0.5, 'square'), INTRO, 0.45)
    note = 0; last_hit = -1
    cache = {}
    for e in sim['events']:
        t = INTRO + e['t']
        if e['type'] == 'wall':
            add(tone(1800 + 300 * (e['i'] % 3), 0.05), t, 0.06)
        elif e['type'] == 'hit':
            if t - last_hit < 0.06: continue
            last_hit = t
            semis = scale[note % len(scale)] + (12 if e['crit'] else 0)
            f = base * 2 ** (semis / 12)
            if f not in cache: cache[f] = pluck(f, 0.6)
            add(cache[f], t, 0.55 if not e['crit'] else 0.8)
            add(thump(), t, 0.5 if not e['crit'] else 0.9)
            note += 1
        elif e['type'] == 'pop':
            add(noise(0.5, 7), t, 0.5); add(thump(), t, 1.0)
            for k, s in enumerate([0, -5, -12]): add(tone(base * 2 ** (s / 12), 0.4, 'square'), t + 0.08 * k, 0.25)
    # victory arpeggio
    tw = INTRO + sim['dur'] + 0.25
    for k, s in enumerate([0, 4, 7, 12, 16, 19, 24]):
        f = base * 2 * 2 ** (s / 12)
        add(pluck(f, 1.2), tw + 0.09 * k, 0.6)
    add(tone(base * 2, 1.6, 'square', 0.6), tw + 0.7, 0.3)
    out = out[:int(total * SR)]
    out = np.tanh(out * 1.2) * 0.9
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())


# ---------------------------------------------------------------- video
def font(sz, f=FONT): return ImageFont.truetype(f, sz)


def text(d, xy, s, sz, fill, stroke=8, anchor='mm', f=FONT, sfill=(0, 0, 0)):
    d.text(xy, s, font=font(sz, f), fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)


def background():
    bg = Image.new('RGB', (W, H), (14, 16, 32))
    px = np.zeros((H, W, 3), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.hypot(xx - CX, yy - CY) / 1100
    for c, (a, b) in enumerate([(40, 12), (30, 14), (80, 30)]):
        px[..., c] = b + (a - b) * np.clip(1 - r, 0, 1)
    bg = Image.fromarray(px.astype(np.uint8))
    d = ImageDraw.Draw(bg)
    for k in range(0, W, 60): d.line([(k, 0), (k, H)], fill=(26, 28, 52), width=2)
    for k in range(0, H, 60): d.line([(0, k), (W, k)], fill=(26, 28, 52), width=2)
    glow = Image.new('RGB', (W, H), (0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([CX - AR - 14, CY - AR - 14, CX + AR + 14, CY + AR + 14], outline=(90, 200, 255), width=26)
    glow = glow.filter(ImageFilter.GaussianBlur(18))
    bg = Image.fromarray(np.clip(np.asarray(bg, np.int16) + np.asarray(glow, np.int16), 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(bg)
    d.ellipse([CX - AR, CY - AR, CX + AR, CY + AR], fill=(10, 12, 26), outline=(140, 225, 255), width=10)
    return bg


def render(ep, cfg, sim, frames_only=None):
    teams = cfg['teams']; n = len(teams)
    cols = [hexrgb(tm['color']) for tm in teams]
    total = INTRO + sim['dur'] + OUTRO
    bg = background()
    hits = [e for e in sim['events'] if e['type'] == 'hit']
    pops = [e for e in sim['events'] if e['type'] == 'pop']
    nfr = int(total * FPS)
    rnd = random.Random(3)
    sparks = []
    for e in pops:
        for k in range(26):
            a = rnd.uniform(0, 2 * math.pi); v = rnd.uniform(250, 900)
            sparks.append((INTRO + e['t'], e['x'], e['y'], math.cos(a) * v, math.sin(a) * v, cols[e['i']]))
    wins = sim['winner']
    def frame(fi):
        t = fi / FPS
        st = t - INTRO
        k = min(max(int(st * FPS), 0), len(sim['frames']) - 1)
        f = sim['frames'][k]
        im = bg.copy(); d = ImageDraw.Draw(im)
        # shake on crits and pops
        shake = 0
        for e in hits:
            if e['crit'] and 0 <= st - e['t'] < 0.2: shake = 14
        for e in pops:
            if 0 <= st - e['t'] < 0.3: shake = 22
        # HP bars (top)
        for i, tm in enumerate(teams):
            y = 300 + i * 96
            hp = f[i][2] if st > 0 else 100
            al = f[i][3] if st > 0 else True
            d.rounded_rectangle([90, y - 34, 990, y + 34], 34, fill=(30, 32, 56), outline=(0, 0, 0), width=4)
            w = int(900 * hp / 100)
            if w > 40: d.rounded_rectangle([90, y - 34, 90 + w, y + 34], 34, fill=cols[i] if al else (80, 80, 90))
            text(d, (120, y + 2), tm['name'] + ('  X' if not al else ''), 50, (255, 255, 255), 6, 'lm')
            text(d, (960, y + 2), f"{int(math.ceil(hp))}", 50, (255, 255, 255), 6, 'rm')
        # trails + balls
        for i in range(n):
            if not f[i][3] and st > 0: continue
            for tr in range(6, 0, -1):
                kk = max(0, k - tr * 2); x, y = sim['frames'][kk][i][0], sim['frames'][kk][i][1]
                if st <= 0: break
                rr = BR * (1 - tr * 0.09); c = tuple(int(v * (0.25 + 0.05 * (6 - tr))) for v in cols[i])
                d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=c)
        for i in range(n):
            if not f[i][3] and st > 0: continue
            x, y = (f[i][0], f[i][1]) if st > 0 else (sim['frames'][0][i][0], sim['frames'][0][i][1])
            x += rnd.uniform(-shake, shake) if shake else 0; y += rnd.uniform(-shake, shake) if shake else 0
            hitflash = any(e['dfn'] == i and 0 <= st - e['t'] < 0.12 for e in hits)
            fill = (255, 255, 255) if hitflash else cols[i]
            r = BR * (1.0 + (0.12 if hitflash else 0))
            if wins == i and st > sim['dur']: r = BR * (1 + 0.6 * min(1, (st - sim['dur']) / 0.5))
            d.ellipse([x - r, y - r, x + r, y + r], fill=fill, outline=(255, 255, 255), width=8)
            name = teams[i]['name']; sz = 52 if len(name) <= 5 else (42 if len(name) <= 7 else 32)
            sz = int(sz * r / BR)
            text(d, (x, y - 6), name, sz, (255, 255, 255), 5)
            if wins == i and st > sim['dur']:
                cx, cy = x, y - r - 40; s = r / BR
                d.polygon([(cx - 70 * s, cy + 30 * s), (cx - 80 * s, cy - 40 * s), (cx - 35 * s, cy - 5 * s), (cx, cy - 55 * s), (cx + 35 * s, cy - 5 * s), (cx + 80 * s, cy - 40 * s), (cx + 70 * s, cy + 30 * s)], fill=(255, 210, 63), outline=(0, 0, 0))
        # damage popups
        for e in hits:
            a = st - e['t']
            if 0 <= a < 0.7:
                yy = e['y'] - 90 - a * 160
                text(d, (e['x'], yy), (f"CRIT -{e['dmg']}" if e['crit'] else f"-{e['dmg']}"), 64 if e['crit'] else 50, (255, 225, 60) if e['crit'] else (255, 255, 255), 6)
        # sparks
        for (t0, x, y, vx, vy, c) in sparks:
            a = t - t0
            if 0 <= a < 0.8:
                px, py = x + vx * a, y + vy * a + 600 * a * a; rr = 14 * (1 - a / 0.8)
                d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=c)
        # pop labels
        for e in pops:
            a = st - e['t']
            if 0 <= a < 1.1: text(d, (CX, CY), f"{teams[e['i']]['name']} IS OUT!", 96, (255, 70, 90), 10)
        # header + intro + outro
        text(d, (CX, 120), ' '.join(cfg['title']), 104, (255, 210, 63), 10)
        badge = cfg.get('badge', 'BATTLE #1')
        if st < 0:
            text(d, (CX, 1640), cfg.get('ask', 'PICK ONE IN 3 SECONDS'), 70, (255, 255, 255), 9)
            c = int(math.ceil(-st))
            if c <= 3: text(d, (CX, CY), str(c), 300, (255, 255, 255), 14)
            else: text(d, (CX, CY), 'WHO WINS?', 120, (255, 255, 255), 12)
        elif st < 0.6:
            text(d, (CX, CY), 'FIGHT!', 200, (255, 70, 90), 14)
        if st > sim['dur'] + 0.2 and wins is not None:
            text(d, (CX, 1640), f"{teams[wins]['name']} WINS!", 120, (255, 210, 63), 12)
            if st > sim['dur'] + 1.0: text(d, (CX, 1770), cfg.get('next', 'WHO FIGHTS NEXT? COMMENT'), 54, (255, 255, 255), 7)
        return im
    if frames_only:
        for ts in frames_only:
            frame(int(ts * FPS)).convert('RGB').save(f"{ep}/test_{ts:05.1f}.jpg", quality=85)
        return
    render_audio(sim, cfg, total, f"{ep}/audio.wav")
    out = f"{ep}.mp4"
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-i', f"{ep}/audio.wav", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k',
                          '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for fi in range(nfr):
        p.stdin.write(frame(fi).convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    print('built', out, 'duration', round(total, 2), 'winner', teams[wins]['name'] if wins is not None else None)


if __name__ == '__main__':
    ep = sys.argv[1].rstrip('/')
    cfg = json.load(open(f"{ep}/battle.json"))
    n = len(cfg['teams'])
    if '--search' in sys.argv:
        res = []
        for s in range(400):
            sim = simulate(n, s); res.append((drama(sim, n), s, round(sim['dur'], 1), sim['winner']))
        for r in sorted(res, reverse=True)[:10]: print(r)
        sys.exit()
    sim = simulate(n, cfg['seed'])
    print('fight', round(sim['dur'], 1), 's, winner', cfg['teams'][sim['winner']]['name'] if sim['winner'] is not None else None)
    if '--frames' in sys.argv:
        ts = [float(x) for x in sys.argv[sys.argv.index('--frames') + 1].split(',')]
        render(ep, cfg, sim, ts)
    else:
        render(ep, cfg, sim)
