# Tested recipes: bpy 5.3.1, headless

Verified: 2026-12-10 (bpy 5.3.1 on Python 3.13, Linux, 4 CPU cores, no
GPU).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: working starting points for an edit, a compositor pass and a
log of the environment. Each script was tried in isolated mode, given a
folder, and produced the files described [S40]. The product's engine
builds its own jobs (engine-support.md); these show the data API the
engine relies on and what a failure looks like.

Fits: working starting points for an edit, a compositor pass and a log of the
environment.

Not for: the product's own engine jobs, which it builds itself (engine-
support.md).

## Install and start

- `pip install bpy==5.3.1` pulled a 427.6 MB wheel for CPython 3.13
  (`cp313`, `manylinux_2_28`, x86-64) [S40]. The module imported in
  about 0.4 seconds and held about 440 MB of memory at rest (measured)
  [S40]. Other versions listed on the index on the same day: 5.3.0,
  5.2.0 to 5.2.5, 5.1.0 to 5.1.2 [S40].
- Use Python's isolated mode so a stray `PYTHONPATH` or a file named like a
  library in the folder cannot change what loads.
- Cycles is enabled by default in the module; the engine can be set
  directly (`scene.render.engine = 'CYCLES'`) [S40].

## Recipe 1: a cut with a dissolve and sound, rendered to H.264

Result when run: `edit_0001-0110.mp4`, H.264 640 x 360, 25 fps, 110
frames (4.400 s), AAC 48 kHz stereo (4.416 s); rendering took under a
second on this machine (colour strips; real footage costs more) [S40].
That run was at 25 fps; the script now sets 30 (5ai) and was not re-run.
The audio is 16 ms longer than the picture: inside one frame (40 ms
at 25 fps), the usual encoder padding [judgment].

```python
import bpy, math, struct, wave, os, sys
out = sys.argv[-1]                      # output folder
sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y = 640, 360
sc.render.fps, sc.render.fps_base = 30, 1.0   # 24 cinematic only
sc.render.use_compositing = False       # no GPU context needed
se = sc.sequence_editor_create()
def clip(name, ch, start, n, rgb):
    s = se.strips.new_effect(name=name, type='COLOR', channel=ch,
                             frame_start=start, length=n)
    s.color = rgb
    return s
a = clip('a', 1, 1, 60, (0.8, 0.1, 0.1))
b = clip('b', 2, 51, 60, (0.1, 0.1, 0.8))
x = se.strips.new_effect(name='x', type='CROSS', channel=3,
                         frame_start=51, length=10, input1=a, input2=b)
wav = os.path.join(out, 'tone.wav')
with wave.open(wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
    w.writeframes(b''.join(struct.pack('<h', int(8000 * math.sin(
        2 * math.pi * 440 * i / 48000))) for i in range(48000 * 5)))
snd = se.strips.new_sound('tone', wav, 4, 1)
snd.volume = 0.5
sc.frame_start, sc.frame_end = 1, 110
im = sc.render.image_settings
im.media_type = 'VIDEO'                 # before file_format
im.file_format = 'FFMPEG'
ff = sc.render.ffmpeg
ff.format, ff.codec = 'MPEG4', 'H264'
ff.constant_rate_factor = 'MEDIUM'
ff.audio_codec, ff.audio_mixrate, ff.audio_channels = 'AAC', 48000, 'STEREO'
sc.render.filepath = os.path.join(out, 'edit_')
bpy.ops.render.render(animation=True)
print('done', os.listdir(out))
```

What to copy from it:
- Create strips with the data API; no operator is used (see
  headless-troubleshooting.md for why).
- Turn the compositor off when you do not need it; on a machine with no
  GPU context it avoids the abort described there.
- Set `media_type` before `file_format`.
- Read the output folder after the render and check it.

## Recipe 2: a compositor pass (blur) on a rendered frame

Result when run: `still.png`, 480 x 270, different from the same render
with compositing off (compared by pixel) [S40].

```python
import bpy, sys, os
out = sys.argv[-1]
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
sc.cycles.samples, sc.cycles.use_denoising = 8, False
bpy.ops.import_scene.gltf(filepath=sys.argv[-2])   # a supplied model
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
sc.collection.objects.link(cam)
cam.location, cam.rotation_euler = (0, -6, 0), (1.5708, 0, 0)
sc.camera = cam
sc.render.resolution_x, sc.render.resolution_y = 480, 270
ng = bpy.data.node_groups.new('fx', 'CompositorNodeTree')
ng.interface.new_socket('Image', in_out='INPUT',
                        socket_type='NodeSocketColor')
ng.interface.new_socket('Image', in_out='OUTPUT',
                        socket_type='NodeSocketColor')
gi, go = ng.nodes.new('NodeGroupInput'), ng.nodes.new('NodeGroupOutput')
blur = ng.nodes.new('CompositorNodeBlur')
blur.inputs['Size'].default_value = (30, 30)
ng.links.new(gi.outputs[0], blur.inputs['Image'])
ng.links.new(blur.outputs[0], go.inputs[0])
sc.compositing_node_group = ng          # deprecated name, removed in 6.0
sc.render.compositor_device = 'CPU'     # avoids the GPU-context abort
sc.render.use_compositing = True
sc.render.image_settings.media_type = 'IMAGE'
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(out, 'still')
bpy.ops.render.render(write_still=True)
```

What to copy: the node group needs Group Input and Group Output nodes
and interface sockets; the effect nodes' settings are input sockets;
the scene points at the group; `compositor_device = 'CPU'` is set
before rendering [S40][S5].

## Recipe 3: log the environment first

```python
import bpy, sys, platform, addon_utils
print('blender', bpy.app.version_string, 'python', sys.version.split()[0])
print('platform', platform.platform())
p = bpy.context.preferences.addons['cycles'].preferences
print('devices', [(d.name, d.type) for d in p.devices])
sc = bpy.context.scene
print('view', sc.view_settings.view_transform,
      'display', sc.display_settings.display_device)
```

On the test machine this printed one device, the CPU (an Intel Xeon
at 2.30 GHz), view AgX and display sRGB [S40]. A job log that lacks
these lines cannot explain a cost or colour surprise.

## Check the result, not the log

After a render, read the file with ffprobe: codec, size, frame rate,
frame count, duration, audio streams. The numbers in Recipe 1 came
from `ffprobe -show_entries stream=codec_name,width,height,r_frame_rate,
duration,nb_frames,sample_rate,channels`. A render that returns without
an error can still hold the wrong size or no audio.

## Not tested here

EEVEE and GPU compositing (no GPU context in the test container),
Cycles on a GPU, movie strips from real footage, hardware decoding,
and the product engine's own `finish.py`. Treat any statement about
them in this pack as manual-based until measured on the rented machine.

## Choosing

Deepened 2026-12-14. Recipes were checked against `bpy` 5.3.1;
the older distribution Blender 4.0.2 rejected `strips_all` and
`compositing_node_group` (python-headless.md lists both builds)
[S13920].

- A cut with a dissolve and sound: recipe 1 on the sequencer; not
  a hand-assembled FFmpeg join, unless the cut is only a copy.
- A blur or grade on a rendered frame: recipe 2 (compositor); not
  a second Blender session per frame: use FFmpeg filters for a
  plain grade (the ffmpeg pack).
- Any job: recipe 3 first (log the environment); not after the
  first failure.
- The checks after a render: probe the file, count frames, view one
  frame; not the exit code, which stays 0 on some failures
  (headless-troubleshooting.md).
