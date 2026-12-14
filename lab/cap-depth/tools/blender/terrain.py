"""Desert terrain for the depth plates: pure numpy height fields.

Everything is deterministic (fixed phases), so a render can be repeated.
Units are metres. x is across the frame, y is away from the camera.
"""
import numpy as np

RNG = np.random.default_rng(7)
PHASE = RNG.uniform(0, 2 * np.pi, 64)


def soft_noise(x, y, scale, seed=0, octaves=4):
    """Sum of rotated sines: cheap smooth noise in [-1, 1]."""
    out = np.zeros_like(x)
    amp, freq = 1.0, 1.0 / scale
    for o in range(octaves):
        a = PHASE[(seed + o * 3) % 60] * 1.7
        b = PHASE[(seed + o * 3 + 1) % 60]
        c = PHASE[(seed + o * 3 + 2) % 60]
        u = x * np.cos(a) + y * np.sin(a)
        v = -x * np.sin(a) + y * np.cos(a)
        out += amp * np.sin(u * freq + b) * np.cos(v * freq * 0.83 + c)
        amp *= 0.5
        freq *= 2.1
    return out / 1.6


def dunes(x, y, wavelength, height, theta, seed):
    """Sharp-crested dunes: crest lines at angle theta, warped by noise."""
    warp = soft_noise(x, y, wavelength * 3.0, seed) * 1.4
    d = (x * np.cos(theta) + y * np.sin(theta)) / wavelength + warp
    saw = 1.0 - np.abs(np.sin(np.pi * d))
    # Asymmetric slope: gentle windward side, steep slip face.
    lean = 0.35 * np.sin(2 * np.pi * d)
    mod = 0.55 + 0.45 * soft_noise(x, y, wavelength * 5.0, seed + 9)
    return height * mod * (saw ** 1.3 + lean * 0.4)


def sand(x, y):
    base = dunes(x, y, 120.0, 17.0, 0.30, 1)
    base += dunes(x, y, 46.0, 5.0, -0.45, 5)
    base += soft_noise(x, y, 400.0, 11) * 5.0
    # Calm ground at the camera so the lens never sits inside a dune.
    return base * np.clip(y / 40.0, 0.05, 1.0) - 3.0


def ridge(x, y):
    """Distant rocky range: ridged noise, tall and jagged."""
    n = soft_noise(x, y, 900.0, 20, octaves=6)
    r = 1.0 - np.abs(n)
    big = 0.5 + 0.5 * soft_noise(x * 0.3, y * 0.3, 2500.0, 30)
    return (r ** 2.2) * 520.0 * big - 30.0


def band_grid(y0, y1, nx, ny, spread):
    """Rows spaced geometrically in y (dense near the camera)."""
    ys = y0 * (y1 / y0) ** np.linspace(0, 1, ny)
    out_x, out_y = [], []
    for y in ys:
        half = y * spread
        out_x.append(np.linspace(-half, half, nx))
        out_y.append(np.full(nx, y))
    return np.array(out_x), np.array(out_y)
