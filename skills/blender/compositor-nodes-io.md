# Compositor nodes: input and output

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: input, output and utility nodes, and the file output node.

In 5.3 most node settings are input sockets, not properties: set
`node.inputs['Threshold'].default_value`; menu choices are string sockets that
accept the display name and list the valid choices in the error when wrong
[S40]. Defaults below are the socket defaults of a new node; the list after
`of` is the choice set [S40].

Fits: input, output and utility nodes, and the file output node.

Not for: colour nodes, alpha, maths and filter nodes, or keying and transform
nodes, which have their own compositor-nodes files.

## Notes

- Since 5.3 the default compositor tree is Group Input to Group Output with no
  Render Layers node; the group output acts as the viewer when no viewer exists
  [S5].
- File Output: the default file name is `{blend_name}` [S5]. Write OpenEXR
  multilayer for masters, PNG for 8-bit work (delivery-and-export.md).
- Texture nodes (Noise, White Noise) can make procedural grain or dust layers
  [S40]; the Film Grain node in the latest manual is absent from 5.3.1 [S30].

## Nodes

### Image (`Image`)

Outputs: Image, Alpha
- `frame_duration` (int; default 0; range 0..1048574): Number of images of a
  movie to use
- `frame_start` (int; default 0; range -1048574..1048574): Global starting
  frame of the movie/sequence, assuming first picture has a #1
- `frame_offset` (int; default 0; range -1048574..1048574): Offset the number
  of the frame to use in the animation
- `use_cyclic` (boolean; default off): Cycle the images in the movie
- `use_auto_refresh` (boolean; default off): Always refresh image on frame
  changes
- `has_layers` (boolean; default off): True if this image has any named layer
- `view` (enum; default ALL) | ALL
- `has_views` (boolean; default off): True if this image has multiple views

### Render Layers (`RLayers`)

Outputs: Image, Alpha

### Movie Clip (`MovieClip`)

Outputs: Image, Alpha, Offset X, Offset Y, Scale, Angle

### Blank Image (`BlankImage`)

Inputs: Color (0,0,0,1); Size (1920,1080)
Outputs: Image

### Bokeh Image (`BokehImage`)

Inputs: Flaps 5; Angle 0; Roundness 0; Catadioptric Size 0; Color Shift 0
Outputs: Image

### Color (`RGB`)

Outputs: Color

### Time Curve (`Time`)

Inputs: Start Frame 1; End Frame 250
Outputs: Factor
- `curve` (pointer)

### Scene Time (`SceneTime`)

Outputs: Seconds, Frame

### String To Image (`StringToImage`)

Inputs: String ''; Font <bpy_struct, VectorFont("Bfont Regular") at
  0x259ad148>; Size 128; Horizontal Alignment 'Center' of [Left, Center,
  Right]; Vertical Alignment 'Middle' of [Top, Top Baseline, Middle, Bottom
  Baseline, Bottom]; Wrap True; Width 1920
Outputs: Image

### File Output (`OutputFile`)

Inputs:
- `active_item_index` (int; default 0; range 0..-): Index of the active item
- `directory` (string): The directory where the image will be written
- `file_name` (string): The base name of the file. Other information might be
  included in the final file name depending on the node options
- `save_as_render` (boolean; default on): Apply render part of display
  transform when saving byte image
- `use_file_extension` (boolean; default on): Add the file format extensions to
  the saved file name (eg: filename + .jpg)

### Viewer (`Viewer`)

Inputs: Image (0,0,0,1)
- `ui_shortcut` (int; default 0; range -32768..32767)

### Split (`Split`)

Inputs: Position (0.5,0.5); Rotation 0.7854; Image (0.8,0.8,0.8,1); Image
  (0.8,0.8,0.8,1)
Outputs: Image

### Value (`ShaderNodeValue`)

Inputs:
Outputs: Value

### Noise Texture (`ShaderNodeTexNoise`)

Inputs: Vector (0,0,0); W 0; Scale 5; Detail 2; Roughness 0.5; Lacunarity 2;
  Offset 0; Gain 1; Distortion 0
Outputs: Factor, Color
- `noise_dimensions` (enum; default 1D) | 1D, 2D, 3D, 4D: Number of dimensions
  to output noise for
- `noise_type` (enum; default FBM) | MULTIFRACTAL, RIDGED_MULTIFRACTAL,
  HYBRID_MULTIFRACTAL, FBM, HETERO_TERRAIN: Type of the Noise texture
- `normalize` (boolean; default on): Normalize outputs to 0.0 to 1.0 range

### White Noise Texture (`ShaderNodeTexWhiteNoise`)

Inputs: Vector (0,0,0); W 0
Outputs: Value, Color
- `noise_dimensions` (enum; default 1D) | 1D, 2D, 3D, 4D: Number of dimensions
  to output noise for

### Blackbody (`ShaderNodeBlackbody`)

Inputs: Temperature 6500
Outputs: Color

## Choosing

Re-read 2026-12-14: node names checked against `bpy` 5.3.1 (0
unknown of 18 listed) [S13921]. A 5.3 trap: the default tree has no
Render Layers node (python-headless.md).

- Rendered passes into a grade: Render Layers in an old file, or a
  group input in 5.3; not an assumption that either exists.
- Several outputs from one pass set: File Output with named slots;
  not one render per output.
- Frames from a plate: Image or Movie Clip input; not a Render
  Layers node.
- Near alternative: FFmpeg filters for a plain frame-by-frame
  operation (the ffmpeg pack); cheaper than starting Blender.
