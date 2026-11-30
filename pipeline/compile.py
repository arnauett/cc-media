#!/usr/bin/env python3
"""Weekly long-form compilation for YouTube (16:9, 1920x1080).

usage: python3 pipeline/compile.py <first_day> <last_day> [--out episodes/comp_01-07.mp4]

For every episode episodes/epNNN.mp4 in the range: a 1.2 s title card "DAY N" (whoosh), then the episode
scaled into the centre of a 16:9 frame over a blurred, darkened copy of itself. Opening card + closing card
("SUBSCRIBE - new episode every day") are added. Audio is kept from the episodes.
"""
import os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
if not os.path.exists(FONT):
    FONT = os.path.join(ROOT, "fonts", "LuckiestGuy-Regular.ttf")


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def card(path, lines, dur, bg="0x0a0620"):
    draws = []
    n = len(lines)
    for i, (txt, size, col) in enumerate(lines):
        y = f"(h-{size})/2+{int((i - (n - 1) / 2) * size * 1.15)}"
        txt = txt.replace(":", r"\:").replace("'", "’")
        draws.append(f"drawtext=fontfile={FONT}:text='{txt}':fontsize={size}:fontcolor={col}:x=(w-text_w)/2:y={y}:borderw=6:bordercolor=black")
    vf = ",".join(draws)
    run(["ffmpeg", "-y", "-f", "lavfi", "-i", f"color=c={bg}:s=1920x1080:r=30:d={dur}",
         "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo", "-t", str(dur), "-vf", vf,
         "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "48000", "-shortest", path])


def wide(src, path):
    fc = ("[0:v]split[a][b];[a]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=30:3,eq=brightness=-0.25[bg];"
          "[b]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,fps=30,format=yuv420p[v]")
    run(["ffmpeg", "-y", "-i", src, "-filter_complex", fc, "-map", "[v]", "-map", "0:a", "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "20", "-c:a", "aac", "-ar", "48000", "-ac", "2", path])


def main():
    a, b = int(sys.argv[1]), int(sys.argv[2])
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else os.path.join(ROOT, "episodes", f"comp_{a:02d}-{b:02d}.mp4")
    tmp = tempfile.mkdtemp()
    parts = []
    p = os.path.join(tmp, "open.mp4")
    card(p, [("CHAD THE NPC", 150, "0xffe14a"), (f"THE FULL STORY · DAYS {a}–{b}", 80, "white"), ("THE INTERNET CONTROLS HIM", 60, "0xff3df2")], 3.0)
    parts.append(p)
    for d in range(a, b + 1):
        src = os.path.join(ROOT, "episodes", f"ep{d:03d}.mp4")
        if not os.path.exists(src):
            print("missing", src); continue
        c = os.path.join(tmp, f"c{d}.mp4"); card(c, [(f"DAY {d}", 200, "white")], 1.2); parts.append(c)
        w = os.path.join(tmp, f"w{d}.mp4"); wide(src, w); parts.append(w)
    p = os.path.join(tmp, "end.mp4")
    card(p, [("WHAT SHOULD CHAD DO NEXT?", 100, "0xffe14a"), ("COMMENT A OR B ON TODAY'S SHORT", 64, "white"), ("SUBSCRIBE · NEW EPISODE EVERY DAY", 64, "0x3ee07a")], 4.0)
    parts.append(p)
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{x}'\n" for x in parts))
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
         "-c:a", "aac", "-ar", "48000", "-af", "loudnorm=I=-14:TP=-1.5", "-movflags", "+faststart", out])
    print("built", out)


if __name__ == "__main__":
    main()
