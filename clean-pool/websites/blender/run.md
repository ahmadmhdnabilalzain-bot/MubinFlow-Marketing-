# Blender: running it with no screen

Get it only from the official site, and check the sum:
```sh
B=https://download.blender.org/release/Blender5.3
curl -sfO $B/blender-5.3.1-linux-x64.tar.xz
curl -sfO $B/blender-5.3.1.sha256
grep linux-x64 blender-5.3.1.sha256 | sha256sum -c
tar -xJf blender-5.3.1-linux-x64.tar.xz
BL=$PWD/blender-5.3.1-linux-x64/blender
$BL -b --factory-startup -P script.py -- your arguments
```
- Always `-b` (no window) and `--factory-startup` (no one's settings).
  Your own arguments come after `--`.
- Use the Cycles engine on the CPU. EEVEE and the graphics compositor die
  with exit 134 where there is no graphics library.
- A failed script may still exit 0: search the log for `Error` and
  `Traceback`, and check that the output file exists. Open the picture.
- `use_nodes` deprecation warnings are harmless on 5.3.1.
- Give full paths for outputs: a relative path may land somewhere else.
