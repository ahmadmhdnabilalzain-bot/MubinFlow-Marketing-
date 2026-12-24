# Blender: render settings and times

Measured on 4 CPU cores, no graphics card:

| Job | Size | Samples | Time |
|---|---|---|---|
| Hero still | 640 x 800 | 96 | 55 s |
| 24-frame move | 360 x 450 | 32 | 155 s (6.5 s a frame) |
| 12-frame clear loop | 270 x 338 | 32 | 40 s |

- Draft at 16 to 32 samples; final still 128 to 256. Denoise always.
- Time grows with the pixels: time one frame first.
- 1080p or 720p at most, never 4K (B22). Wide and tall are two renders
  with their own framing, never one crop.
- Render long jobs as numbered PNG frames: a stop loses one frame only.
