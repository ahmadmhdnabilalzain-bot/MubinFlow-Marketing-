"""The engraved site plan of the picked picture: a real relief cut into a
metal plate. An invented plot: no words and no figures.
"""
import math

import bpy
import numpy as np

CUT = 0.022  # how deep a main line is cut (units of 100 picture pixels)
STEP = 0.006  # grid spacing


class Sheet:
    """A height field drawn in the sheet's own coordinates, 0..100 across
    and 0..76 down; positive is into the metal."""

    def __init__(self, w, h):
        self.nx, self.ny = int(w / STEP) + 1, int(h / STEP) + 1
        self.w, self.h = w, h
        x = np.linspace(0, 100, self.nx, dtype=np.float32)
        y = np.linspace(0, 76, self.ny, dtype=np.float32)
        self.x, self.y = np.meshgrid(x, y)
        self.deep = np.zeros_like(self.x)

    def window(self, x0, y0, x1, y1, pad):
        cx = self.nx / 100
        cy = self.ny / 76
        return (slice(max(0, int((min(y0, y1) - pad) * cy)),
                      int((max(y0, y1) + pad) * cy) + 2),
                slice(max(0, int((min(x0, x1) - pad) * cx)),
                      int((max(x0, x1) + pad) * cx) + 2))

    def line(self, a, b, width=0.3, depth=CUT):
        """A V-shaped groove from a to b."""
        width *= 0.42
        at = self.window(*a, *b, width * 2)
        x, y = self.x[at] - a[0], self.y[at] - a[1]
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = np.clip((x * dx + y * dy) / max(dx * dx + dy * dy, 1e-6), 0, 1)
        far = np.hypot(x - t * dx, y - t * dy)
        groove = depth * np.clip((width - far) / (width * 0.6), 0, 1)
        self.deep[at] = np.where(groove > 0, np.maximum(self.deep[at],
                                                        groove),
                                 self.deep[at])

    def path(self, points, closed=True, **how):
        ends = points[1:] + points[:1] if closed else points[1:]
        for a, b in zip(points, ends):
            self.line(a, b, **how)

    def block(self, points, rise=0.02, gap=1.3):
        """A building: raised, hatched, with a double outline."""
        inside = np.zeros(self.x.shape, bool)
        for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1]):
            if ay == by:
                continue
            cross = (ay > self.y) != (by > self.y)
            at = ax + (self.y - ay) * (bx - ax) / (by - ay)
            inside ^= cross & (self.x < at)
        saw = np.abs(((self.x + self.y) / gap) % 1 - 0.5) * 2
        hatch = CUT * 0.6 * np.clip((saw - 0.45) * 3, 0, 1)
        self.deep[inside] = hatch[inside] - rise
        self.path(points, width=0.38)
        cx = sum(p[0] for p in points) / len(points)
        cy = sum(p[1] for p in points) / len(points)
        self.path([(cx + (x - cx) * 0.86, cy + (y - cy) * 0.86)
                   for x, y in points], width=0.16)

    def arc(self, c, r, a0, a1, **how):
        pts = [(c[0] + r * math.cos(a), c[1] + r * math.sin(a)) for a in
               (math.radians(a0 + (a1 - a0) * i / 16) for i in range(17))]
        self.path(pts, closed=False, **how)

    def ring(self, c, r, **how):
        self.arc(c, r, 0, 360, **how)


def details(s):
    """Fine work: walls, doors, planting and a second dimension run."""
    for i in range(22):
        s.line((76 + i * 0.55, 24), (77.5 + i * 0.55, 34 + i % 3),
               width=0.14)
    for x, y in ((45, 14), (45, 19), (45, 24), (45, 29), (45, 34)):
        s.ring((x, y), 0.9, width=0.18)
    for x0, x1, y in ((14, 25, 9.8), (25, 41, 9.8), (55, 70, 9.8)):
        s.line((x0, y), (x1, y), width=0.14)
        for x in (x0, x1):
            s.line((x, y - 0.9), (x, y + 0.9), width=0.14)
    s.path([(38, 17), (52, 17), (52, 36), (38, 36)], width=0.16)
    for i in range(7):
        s.line((38, 19.5 + i * 2.3), (52, 19.5 + i * 2.3), width=0.12)
    s.arc((34, 35), 3.5, 0, 90, width=0.16)
    s.arc((57, 36), 4.5, 90, 180, width=0.16)
    for i in range(12):
        s.line((62 + i * 1.5, 52), (63 + i * 1.5, 59), width=0.12)


HEAVY, MID, FINE = 0.75, 0.44, 0.27


def rooms(s, x0, y0, x1, y1, nx, ny):
    """A floor laid out inside a building: walls, doors, stairs."""
    for i in range(1, nx):
        x = x0 + (x1 - x0) * i / nx
        s.line((x, y0), (x, y1 - 1.6), width=MID)
        s.arc((x, y1 - 1.6), 1.1, 0, 90, width=FINE)
    for j in range(1, ny):
        y = y0 + (y1 - y0) * j / ny
        s.line((x0, y), (x1 - 1.4, y), width=MID)
    for k in range(6):
        s.line((x0 + 0.6 + k * 0.55, y0 + 0.6),
               (x0 + 0.6 + k * 0.55, y0 + 2.8), width=FINE)


def chain(s, a, b, parts):
    """A dimension chain: ticks and witness lines, never figures."""
    s.line(a, b, width=FINE)
    dx, dy = b[0] - a[0], b[1] - a[1]
    size = math.hypot(dx, dy)
    nx, ny = -dy / size, dx / size
    for t in parts:
        x, y = a[0] + dx * t, a[1] + dy * t
        s.line((x - nx * 1.1, y - ny * 1.1), (x + nx * 0.8, y + ny * 0.8),
               width=FINE)
        s.line((x - 0.5, y + 0.5), (x + 0.5, y - 0.5), width=MID)


def title(s, x0, y0, x1, y1):
    """An empty title block: cells only."""
    s.path([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], width=MID)
    for k in range(1, 4):
        y = y0 + (y1 - y0) * k / 4
        s.line((x0, y), (x1, y), width=FINE)
    for t in (0.3, 0.72):
        x = x0 + (x1 - x0) * t
        s.line((x, y0 + (y1 - y0) / 4), (x, y1), width=FINE)


def trees(s, at):
    for x, y in at:
        s.ring((x, y), 1.0, width=FINE)
        for k in range(4):
            a = k * math.pi / 4
            d = (0.55 * math.cos(a), 0.55 * math.sin(a))
            s.line((x - d[0], y - d[1]), (x + d[0], y + d[1]), width=FINE)


def survey(s):
    """The density of a real sheet: grid axes, setting-out, planting."""
    for k, x in enumerate((19, 27, 35, 61, 68, 75)):
        y0 = 6.5 + (k % 2)
        for y in range(int(y0), 66, 3):
            s.line((x, y), (x, y + 1.5), width=FINE)
        s.ring((x, y0 - 0.8), 0.8, width=FINE)
    rooms(s, 14, 17, 34, 35, 4, 3)
    rooms(s, 59, 19, 70, 31, 3, 3)
    rooms(s, 58, 50, 80, 60, 5, 2)
    chain(s, (13, 14), (13, 36), (0, 0.3, 0.55, 1))
    chain(s, (44, 10), (71, 10), (0, 0.2, 0.45, 0.62, 1))
    chain(s, (57, 46.5), (81, 42), (0, 0.33, 0.66, 1))
    chain(s, (14, 65), (56, 65), (0, 0.24, 0.5, 0.76, 1))
    chain(s, (85, 26), (87, 58), (0, 0.4, 0.7, 1))
    title(s, 74, 64, 96, 72.6)
    title(s, 79, 3.4, 96.5, 11)
    trees(s, [(11 + 3.1 * i, 60.5) for i in range(1, 2)] +
          [(41 + 2.6 * i, 49.5) for i in range(5)] +
          [(82 - 0.2 * i, 34 + 4 * i) for i in range(6)])
    for r in (7, 8.6, 10.4):  # contours
        s.arc((8, 70), r, 270, 360, width=FINE)
        s.arc((92, 16), r, 90, 170, width=FINE)
    for i in range(26):  # kerb ticks
        s.line((13 + i * 1.5, 41), (13 + i * 1.5, 42), width=FINE)


def detail_lines(s):
    """Hairlines the eye reads as a drawn sheet: setting-out, stairs,
    paving and a second set of dimensions."""
    for y in (13.2, 15.0, 45.2, 47.0, 66.8):
        s.line((12, y), (84, y), width=0.12)
    for x in (11.5, 40.5, 56.5, 72.5, 83.0):
        s.line((x, 9), (x, 68), width=0.12)
    for i in range(24):
        s.line((36 + i * 0.8, 55), (36 + i * 0.8, 59), width=0.12)
        s.line((60 + i * 0.8, 12), (62 + i * 0.8, 17), width=0.1)
    chain(s, (16, 39), (54, 39), (0, 0.18, 0.37, 0.55, 0.78, 1))
    chain(s, (58, 62.5), (80, 62.5), (0, 0.3, 0.55, 0.8, 1))
    chain(s, (37, 17), (37, 36), (0, 0.5, 1))
    rooms(s, 16, 48, 32, 58, 4, 2)
    title(s, 4, 63, 15, 72)


def buildings(s):
    s.block([(14, 17), (25, 17), (25, 13), (41, 13), (41, 29), (34, 29),
             (34, 35), (14, 35)])
    s.block([(57, 49), (80, 45), (83, 58), (60, 62)])
    s.path([(55, 14), (70, 12), (75, 17), (77, 34), (57, 36)], width=0.4)
    s.path([(59, 18), (68, 17), (70, 30), (60, 31)])
    for i in range(6):
        s.line((60 + i * 1.6, 20), (60.6 + i * 1.6, 28), width=0.22)
    s.path([(62, 21), (66, 21), (66, 25), (62, 25)], width=0.45)


def grounds(s):
    s.path([(7, 8), (72, 8), (87, 20), (90, 63), (80, 67), (10, 67),
            (7, 55)], width=0.5)
    s.path([(10, 11), (70, 11), (84, 22), (87, 61), (79, 64), (13, 64),
            (10, 54)], width=0.22)
    s.path([(12, 41), (44, 41), (47, 38), (47, 12)], closed=False)
    s.path([(12, 47), (49, 47), (53, 42), (53, 12)], closed=False)
    for i in range(14):  # the road's centre line
        s.line((14 + i * 2.7, 44), (15.5 + i * 2.7, 44), width=0.2)
    for i in range(10):  # parking bays
        s.line((16 + i * 2.6, 49), (16 + i * 2.6, 55), width=0.2)
    s.line((16, 55), (39.4, 55), width=0.2)
    s.path([(14, 58), (38, 58), (38, 62), (14, 62)], width=0.22)
    for c, r in (((48, 57), 3.2), ((48, 57), 1.6)):
        s.ring(c, r, width=0.25)
    for at in ((12, 38), (17, 38), (22, 38), (27, 38), (79, 30), (81, 36),
               (55, 57), (58, 66)):
        s.ring(at, 1.25, width=0.22)
    s.arc((44, 62), 4, 180, 270, width=0.22)
    s.arc((52, 62), 4, 270, 360, width=0.22)
    s.path([(78, 14), (81, 9), (84, 14), (81, 12.5)], width=0.24)


def margins(s):
    """Frame, dimension lines with ticks, an empty title block."""
    s.path([(2, 2), (98, 2), (98, 74), (2, 74)], width=0.35)
    for x0, x1, y in ((7, 41, 5), (41, 72, 5), (10, 46, 70.5),
                      (46, 80, 70.5)):
        s.line((x0, y), (x1, y), width=0.2)
        for x in (x0, x1):
            s.line((x - 0.8, y + 0.8), (x + 0.8, y - 0.8), width=0.25)
            s.line((x, y - 1.3), (x, y + 1.8), width=0.18)
    for y0, y1, x in ((8, 36, 4.5), (36, 67, 4.5), (20, 40, 93),
                      (40, 63, 93)):
        s.line((x, y0), (x, y1), width=0.2)
        for y in (y0, y1):
            s.line((x - 0.8, y + 0.8), (x + 0.8, y - 0.8), width=0.25)
            s.line((x - 1.3, y), (x + 1.8, y), width=0.18)
    for y in (68, 70, 72):
        s.line((83, y), (96, y), width=0.2)
    for x in (83, 87, 96):
        s.line((x, 68), (x, 72), width=0.2)
    for a, b in (((76, 5), (96, 5)), ((76, 7), (96, 7))):
        s.line(a, b, width=0.2)


def plate(name, w, h, mat):
    """The plate, facing -y, its relief drawn in; `flat` says how to
    stand in for it once its light is baked."""
    s = Sheet(w, h)
    grounds(s)
    buildings(s)
    details(s)
    survey(s)
    detail_lines(s)
    margins(s)
    xs = (s.x / 100 - 0.5) * w
    zs = (0.5 - s.y / 76) * h
    verts = np.stack([xs, s.deep, zs], axis=-1).reshape(-1, 3)
    row = np.arange(s.nx - 1) + (np.arange(s.ny - 1) * s.nx)[:, None]
    faces = np.stack([row, row + s.nx, row + s.nx + 1, row + 1],
                     axis=-1).reshape(-1, 4)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts.tolist(), [], faces.tolist())
    mesh.materials.append(mat)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(40))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj["relief"] = [float(w), float(h)]
    return obj


def flatten(obj):
    """A plain rectangle in the plate's place, for the baked export."""
    w, h = obj["relief"]
    mesh = bpy.data.meshes.new(obj.name + "_flat")
    mesh.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2),
                      (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [],
                     [(0, 1, 2, 3)])
    mesh.materials.append(obj.data.materials[0])
    mesh.uv_layers.new(name="UVMap")
    old = obj.data
    obj.data = mesh
    bpy.data.meshes.remove(old)
    del obj["relief"]
