#!/usr/bin/env python3
"""Watch a whole video in a few images (contact sheets) + a motion log.

usage:  python scripts/sheet.py <video.mp4> [every=0.5] [outdir]
  every   seconds between thumbnails (0.5 = 2 per second, 0.25 = 4 per second)
  outdir  default: out/review/<video name>/

writes:
  sheet_NN.jpg  6 x 4 thumbnails each (24 frames), timestamp in the corner
  motion.txt    CUT (hard change), POP (something jumps in one frame), FREEZE (>1 s with no motion)

Why sheets: Claude pays per image, not per frame. One 1080x1280 sheet of 24 frames costs about the
same context as ONE full-size frame (~1.8k tokens), so watching a 35 s video at 0.5 s is ~3 sheets
(~6k tokens) instead of 70 frames (~130k tokens). Use full stills only for fine detail.

Uses Remotion's own ffmpeg (node_modules) and Pillow. No extra installs.
"""
import json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BIN = os.path.join(ROOT, 'node_modules', '@remotion', 'compositor-win32-x64-msvc')
FFMPEG, FFPROBE = os.path.join(BIN, 'ffmpeg.exe'), os.path.join(BIN, 'ffprobe.exe')
COLS, ROWS, THUMB_W = 6, 4, 180

if len(sys.argv) < 2:
    sys.exit(__doc__)
src = sys.argv[1]
every = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
name = os.path.splitext(os.path.basename(src))[0]
out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'out', 'review', name)
os.makedirs(out, exist_ok=True)

info = json.loads(subprocess.check_output([FFPROBE, '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                           'stream=width,height,r_frame_rate:format=duration', '-of', 'json', src]))
st = info['streams'][0]
W, H = st['width'], st['height']
num, den = st['r_frame_rate'].split('/')
fps = float(num) / float(den)
duration = float(info['format']['duration'])


def frames(rate, w):
    """Yield (time, PIL image) at `rate` frames per second, scaled to width w."""
    h = int(round(H * w / W / 2) * 2)
    p = subprocess.Popen([FFMPEG, '-v', 'error', '-i', src, '-vf', f'scale={w}:{h}', '-r', str(rate),
                          '-f', 'image2pipe', '-vcodec', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    size, i = w * h * 3, 0
    while True:
        b = p.stdout.read(size)
        if len(b) < size:
            break
        yield i / rate, Image.frombytes('RGB', (w, h), b)
        i += 1
    p.wait()


# 1. contact sheets
thumbs = list(frames(1 / every, THUMB_W))
per = COLS * ROWS
tw, th = thumbs[0][1].size
for s in range(0, len(thumbs), per):
    chunk = thumbs[s:s + per]
    sheet = Image.new('RGB', (COLS * tw, ROWS * th), 'black')
    d = ImageDraw.Draw(sheet)
    for k, (t, im) in enumerate(chunk):
        x, y = (k % COLS) * tw, (k // COLS) * th
        sheet.paste(im, (x, y))
        d.rectangle([x, y, x + 44, y + 14], fill='black')
        d.text((x + 3, y + 2), f'{t:.1f}s', fill='yellow')
    sheet.save(os.path.join(out, f'sheet_{s // per:02d}.jpg'), quality=85)

# 2. motion log (tiny frames at full frame rate)
g, loc = [0.0], [0.0]
prev = None
for t, im in frames(fps, 72):
    small = im.convert('L')
    if prev is not None:
        diff = ImageChops.difference(small, prev)
        g.append(ImageStat.Stat(diff).mean[0])
        hist = diff.histogram()
        loc.append(sum(hist[50:]) / (small.size[0] * small.size[1]))
    prev = small


def median(v):
    v = sorted(v)
    return v[len(v) // 2] if v else 0.0


lines, still = [], 0
for i in range(2, len(g) - 2):
    nb = median(g[max(1, i - 4):i] + g[i + 1:i + 5])
    nl = median(loc[max(1, i - 4):i] + loc[i + 1:i + 5])
    t = i / fps
    if g[i] > 18 and g[i] > 3 * nb + 4:
        lines.append(f'{t:6.2f}s CUT    change {g[i]:.0f} (around {nb:.0f})')
    elif loc[i] > 0.01 and loc[i] > 4 * nl + 0.006:
        lines.append(f'{t:6.2f}s POP    {loc[i] * 100:.1f}% of the frame jumped in one frame')
    still = still + 1 if g[i] < 0.3 else 0
    if still == round(fps):
        lines.append(f'{t - 1:6.2f}s FREEZE no motion for 1 s')
moving = sum(1 for v in g[1:] if v >= 0.3) / max(1, len(g) - 1)
lines.append(f'summary: {duration:.1f} s, {len(thumbs)} thumbs every {every} s, '
             f'{sum("CUT" in l for l in lines)} cuts, something moves in {moving * 100:.0f}% of frames')
with open(os.path.join(out, 'motion.txt'), 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines) + '\n')
print(f'{len(thumbs)} thumbs in {-(-len(thumbs) // per)} sheet(s) -> {out}')
print(lines[-1])
