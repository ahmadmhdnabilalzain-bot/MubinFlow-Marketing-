# Natron: the free open node compositor

Verified: 2026-12-14

Re-read today from the project's 2.5 documentation [S15400] [S15401]
[S15402] [S15403]; FFmpeg steps run here (FFmpeg 6.1.1).

When you need X, read from the line of Y:
- What Natron does well and where it stops: "What it does well" and
  "Where it stops".
- Run a project with no window, on a server: "Command line".
- Pass files to and from Blender and FFmpeg: "File interchange".
- Which tool for which brief: "Choosing".

## What it is

A free, open-source node compositor under GPLv2, an OpenFX host with
a Python API [S7215] [S7216]. A project is a `.ntp` text file that a
person can open and a script can edit. Nothing in this pack was run
inside Natron: it was not installed here (no package in the image and
a binary download is outside the unit's rules). Every Natron setting
below is read from the documentation, not tried; tag it [unverified]
in a pass until a desk has run it.

## What it does well

- 2D node work: read, key, roto, merge, transform, grade, blur, write.
  Reader and writer nodes name the formats: ReadFFmpeg, ReadOIIO,
  ReadPNG, ReadPSD, ReadSVG, ReadPDF, WriteFFmpeg, WriteOIIO,
  WritePNG, WritePFM [S15401].
- Colour: the OpenImageIO nodes carry an OpenColorIO config with an
  input and a file colour space, so a linear EXR and a display PNG
  can be told apart in the node, not by habit [S15401].
- Alpha state is explicit on read: ReadOIIO outputs premultiplied
  and a "File Premult" setting corrects wrong file metadata; opaque
  means alpha is taken as 1 and ignored in colour conversion
  [S15401]. This is the state a hand-over most often gets wrong
  (`frameworks/alpha-colour-and-bit-depth.md`).
- Free hand-over: the project text opens on any seat; a client with
  no licence can still open it.
- A batch route (below), which a free Fusion seat does not give.

## Where it stops

- Not a 3D pipeline: no solve to compete with a tracker built for it;
  take the camera from Blender or a tracking tool.
- Deep, stereo and Cryptomatte work: not found on the node pages
  read today. Check the node list of the version you hold before you
  promise them [unverified].
- Multi-layer EXR (AOVs): the OIIO write page lists OpenEXR and
  says the data window and display window differ for EXR [S15401];
  it does not say how every layer is split. Test with a file from the
  job before you plan an AOV comp (`library/m9/exr-aovs-cryptomatte.md`).
- Audio: WriteFFmpeg writes no audio; mux afterwards [S15400].
- Support: a community project; a project saved in a newer version
  may not open in an older one. Keep the version in the file name.
- Plug-in support depends on the OpenFX plug-ins installed on the
  render machine, not only on Natron.

## Command line

From the execution page [S15403]:

- `NatronRenderer` has no window and implies background mode; with
  `Natron`, add `-b` (`--background`).
- Render one writer: `NatronRenderer -w MyWriter project.ntp`.
- Override name and range: `NatronRenderer -w MyWriter
  /disk/seq###.exr 1-100 project.ntp`. `###` is the frame pad.
- Several `-w` render several writers; one range applies to all.
- Without `-w`, it renders every Write node in the project: say
  which writers a project holds before you start.
- `-s` (`--render-stats`) writes a `-stats.txt` beside each frame:
  per-node render times. Use it to find the slow node.
- `-l script.py` runs a Python script after the project loads.
- A Python script can build the graph and write: `-t`, or a script
  path with `-o` for the output.

Rule: ask for the project file and the exact command with every
render, and save both in the pass. A render that cannot be repeated
is a hand-made file.

## File interchange

Natron to and from the other tools in this pack:

1. FFmpeg video in. ReadFFmpeg reads "all formats FFmpeg supports",
   but the page says to transcode non-conforming files to a digital
   intermediate; some containers (AVI with H.264, MPEG-1 or 2) have no
   timestamps and must go to MOV [S15402]. The first frame of a video
   is numbered 1.
2. FFmpeg out. WriteFFmpeg takes ProRes (all profiles 10-bit, intra
   frame; 4444 keeps alpha) and DNxHR (no alpha) in MOV [S15400]. The
   page advises writing frames with WriteOIIO and encoding afterwards.
3. Frames are the safe handshake. Run here:
   `ffmpeg -i plate.mov -frames:v 2 f%03d.exr` after
   `-vf format=gbrapf32le` wrote two EXR files; `-pix_fmt yuva444p10le`
   with `-c:v prores_ks -profile:v 4444` wrote a ProRes 4444 with
   alpha, which `ffprobe` read back as `yuva444p12le` (the decoder
   reports 12 bit; the stream is 10-bit ProRes). Check the reported
   depth on your own file before you quote it.
4. Blender to Natron. Render passes from Blender as OpenEXR (frames
   or multilayer), read with ReadOIIO, set the colour space to linear
   and the premult to what the file says. Blender's own settings are
   in `../blender/SKILL.md`. The Blender-to-Natron round trip was not
   run here; treat layer names and the alpha state as [unverified]
   until one frame has been read and checked.
5. Natron to Blender. Write EXR frames with WriteOIIO and read them in
   Blender's compositor or as an image sequence texture; keep file
   names with the shot id and a four-digit pad.
6. Natron to a desk with Nuke or After Effects: send EXR or PNG
   sequences and the `.ntp`, not a ProRes; the desk cannot open the
   graph, so list the nodes and settings in the pass
   (`playbooks/hand-off-to-nuke-and-after-effects.md`).

Traps in every handshake:

- Alpha: straight against premultiplied. Check an edge on a mid-grey
  after the read; a dark rim means the file's state was wrong.
- Colour space: an sRGB PNG read as linear looks washed; the same file
  written twice gets darker each time.
- Bit depth: 8-bit PNG out of a 16-bit comp bands in a sky. Write
  16-bit or EXR when the next step is a grade.
- Frame numbering: video reads from 1, a sequence may start at 0 or
  1001; set the first frame in the reader and record it.

## Choosing

Pick by the brief:

- A 2D job (key, roto, merge, grade, a tracked pin), no Nuke seat, a
  free hand-over wanted: Natron. Key on a clean screen, roto, and a
  merge over a Blender render are its home ground.
- A server batch of many shots with the same graph: Natron's command
  line; the reason to pick it over a free Fusion seat.
- A shot that needs a planar track as the hard part: Mocha Pro, then
  any host (`tools.md`); Natron is not the track.
- A 3D camera, a solve, deep or stereo: Blender or Nuke; not Natron.
- A studio that will open the graph in Nuke: Nuke from the start; a
  Natron graph does not convert.
- A short clock and a team that knows Fusion or After Effects: the
  tool they know. A new tool costs more than the licence it saves.
- A client who needs only the result: the finished frames; do not
  send a project file the client cannot open.

Near alternative: Fusion free inside Resolve. Better tracking and a
grade beside the comp; no batch from the command line without the
paid version [judgment, check the licence page on the day].

## Decision rule

If the job is 2D and has no Nuke seat, use Natron and render by
command with the project saved. If a solve, deep, stereo or
Cryptomatte is in the brief, check the version's node list first; if
it is not there, change the tool before the first frame.

This is the profession's practice and the vendor's reference, not a
standard.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Natron: documentation for 2.5.0, CC BY-SA 4.0; only the cover page read
  today, the command-line options stay on their earlier read [S16453].
- Fusion is the node page inside DaVinci Resolve (node tree; merge, insert,
  mask, adjust, fine-tune animation), GPU accelerated, with FBX and Alembic
  import; the page lists Resolve free and Resolve Studio 21 at $295, a page
  price read today, quote it only as that [S16451].
