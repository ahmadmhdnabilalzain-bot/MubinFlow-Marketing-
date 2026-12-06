"""Text boxes against the safe zone, and text-to-ground contrast, on
decoded frames of the export. Usage: python3 tools/measure_text.py <mp4>"""
import json, subprocess, sys
import numpy as np

F = sys.argv[1]
W, H = 1080, 1920
SAFE = (65, 269, 1015, 1248)
SC = 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc'
# frame, ground hex, text hex, rows to scan (y0, y1), label
CASES = [
    (30, '#F5EEE3', '#1B1613', (900, 1400), 'T01 hook'),
    (240, '#1B1613', '#F5EEE3', (860, 1400), 'T03 claim + T03b terms'),
    (330, '#C8682F', '#1B1613', (1030, 1400), 'T04 proof'),
    (449, '#F5EEE3', '#1B1613', (480, 1400), 'end card T05, URL, T06'),
]


def frame(n):
    cmd = ['ffmpeg', '-v', 'error', '-i', F, '-vf',
           f'select=eq(n\\,{n}),{SC}', '-vframes', '1', '-pix_fmt',
           'rgb24', '-f', 'rawvideo', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(float)


def hx(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def lum(c):
    c = np.asarray(c, float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def ratio(a, b):
    x, y = sorted([lum(a), lum(b)], reverse=True)
    return (x + 0.05) / (y + 0.05)


out = {}
for n, g, t, (y0, y1), name in CASES:
    f = frame(n)
    reg = f[y0:y1]
    d = np.abs(reg - hx(g)).max(2)
    mask = d > 90
    ys, xs = np.where(mask)
    box = [int(xs.min()), int(ys.min() + y0), int(xs.max()),
           int(ys.max() + y0)]
    core = reg[d > 0.85 * d.max()]
    col = core.mean(0)
    out[name] = {
        'frame': n, 'text_box_xyxy': box,
        'inside_safe_zone': bool(box[0] >= SAFE[0] and box[1] >= SAFE[1]
                                 and box[2] <= SAFE[2]
                                 and box[3] <= SAFE[3]),
        'text_colour_sampled': [int(v) for v in col],
        'ground_sampled': [int(v) for v in reg[2, 2]],
        'contrast_ratio_sampled': round(float(ratio(col, reg[2, 2])), 2),
    }
print(json.dumps(out, indent=1))
