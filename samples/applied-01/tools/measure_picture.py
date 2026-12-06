"""Picture measurements on the exported file. Usage:
python3 tools/measure_picture.py out/rimal-reel-master.mp4 [frames-dir]
Prints JSON. Frames are decoded as BT.709 limited-range to full-range RGB."""
import json, subprocess, sys
import numpy as np

F = sys.argv[1]
W, H, FPS = 1080, 1920, 30
CUTS = [60, 150, 195, 270, 360]
SCALE = 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc'
HEX = {'cream': '#F5EEE3', 'black': '#1B1613', 'orange': '#C8682F'}


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def frames_small(w=270, h=480):
    cmd = ['ffmpeg', '-v', 'error', '-i', F, '-vf',
           f'{SCALE},scale={w}:{h}:flags=area', '-pix_fmt', 'rgb24',
           '-f', 'rawvideo', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def frame_full(n):
    cmd = ['ffmpeg', '-v', 'error', '-i', F, '-vf',
           f'select=eq(n\\,{n}),{SCALE}', '-vframes', '1', '-pix_fmt',
           'rgb24', '-f', 'rawvideo', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3)


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def rel_lum(a):
    l = lin(a.astype(float))
    return 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]


def ratio(a, b):
    la, lb = rel_lum(np.array(a)), rel_lum(np.array(b))
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def cut_scores(fr):
    d = np.abs(fr[1:].astype(float) - fr[:-1].astype(float)).mean((1, 2, 3))
    return d / 255.0


def flashes(fr):
    y = rel_lum(fr)
    dy = y[1:] - y[:-1]
    area = (np.abs(dy) >= 0.1).mean((1, 2))
    sign = np.sign(np.where(np.abs(dy) >= 0.1, dy, 0).sum((1, 2)))
    ev = [(i + 1, float(area[i]), int(sign[i])) for i in range(len(area))
          if area[i] > 0.25]
    worst = 0
    for t0 in range(0, len(fr) - FPS + 1):
        w = [e for e in ev if t0 <= e[0] < t0 + FPS]
        flips = sum(1 for a, b in zip(w, w[1:]) if a[2] != b[2])
        worst = max(worst, flips)
    return ev, worst


def shares(fr):
    out = {}
    px = fr.reshape(len(fr), -1, 3).astype(float)
    for k, h in HEX.items():
        near = (np.abs(px - rgb(h)) <= 12).all(2).mean(1)
        out[k] = float(near.mean())
    return out


def bands(n, ground):
    f = frame_full(n).astype(float)
    zones = {'top': f[:269], 'bottom': f[1249:], 'left': f[:, :65],
             'right': f[:, 1016:]}
    return {k: float((np.abs(v - rgb(ground)).max(2) > 60).mean())
            for k, v in zones.items()}


def main():
    fr = frames_small()
    cs = cut_scores(fr)
    mean_y = rel_lum(fr).mean((1, 2))
    ev, worst = flashes(fr)
    flat = [i + 1 for i, v in enumerate(cs) if v < 1e-4]
    det = [i + 1 for i, v in enumerate(cs) if v > 0.08]
    f0 = frame_full(0)
    out = {
        'frames': int(len(fr)),
        'cut_difference': {str(c): round(float(cs[c - 1]), 4)
                           for c in CUTS},
        'detected_cuts_over_0.08': det,
        'frames_identical_to_previous': flat,
        'flash_events_gt25pct_area': ev,
        'max_flashes_in_any_second': worst,
        'mean_luminance_min_max': [round(float(mean_y.min()), 4),
                                   round(float(mean_y.max()), 4)],
        'palette_share_of_pixels': {k: round(v, 3) for k, v in
                                    shares(fr).items()},
        'ground_samples': {},
        'bands_off_ground_fraction': {},
    }
    grounds = {0: 'cream', 100: 'black', 330: 'orange', 400: 'cream',
               230: 'black'}
    for n, g in grounds.items():
        fx = frame_full(n)
        px = fx[1500, 40].astype(int).tolist() if n != 230 else \
            fx[1500, 40].astype(int).tolist()
        out['ground_samples'][f'f{n}'] = {
            'expected': HEX[g], 'sampled': px,
            'max_channel_error': int(np.abs(np.array(px) - rgb(HEX[g])).max())}
    for n, g in {30: 'cream', 330: 'orange', 400: 'cream',
                 245: 'black'}.items():
        out['bands_off_ground_fraction'][f'f{n}'] = bands(n, HEX[g])
    print(json.dumps(out, indent=1))


main()
