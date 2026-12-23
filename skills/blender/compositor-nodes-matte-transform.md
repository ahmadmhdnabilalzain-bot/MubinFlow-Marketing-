# Compositor nodes: keying, masks and transforms

Verified: 2026-12-10 (Blender 5.3.1 module).

Read for: keying, mattes, masks, tracking nodes, crops, transforms and lens
distortion.

In 5.3 most node settings are input sockets, not properties: set
`node.inputs['Threshold'].default_value`; menu choices are string sockets that
accept the display name and list the valid choices in the error when wrong
[S40]. Defaults below are the socket defaults of a new node; the list after
`of` is the choice set [S40].

Fits: keying, mattes, masks, tracking nodes, crops, transforms and lens
distortion.

Not for: colour nodes, input and output nodes, or alpha, maths and filter
nodes, which have their own compositor-nodes files.

## Notes

- Keying outputs Image, Matte and Edges; Key Color, Balance, Black Level, White
  Level, Size, Tolerance, Feather and Strength are its inputs [S40][S16].
- Stabilize, Movie Distortion, Plane Track Deform, Track Position and Keying
  Screen take a clip and its tracking data (tracking-and-stabilisation.md).
- Transform order matters: crop, then scale, then rotate, then translate gives
  different results from other orders; keep one order across a film [judgment].

## Keying, mattes and masks

### Keying (`Keying`)

Inputs: Image (0.8,0.8,0.8,1); Key Color (1,1,1,1); Blur Size 0; Balance 0.5;
  Black Level 0; White Level 1; Size 3; Tolerance 0.1; Garbage Matte 0; Core
  Matte 0; Blur Size 0; Dilate Size 0; Feather Size 0; Feather Falloff 'Smooth'
  of [Smooth, Sphere, Root, Inverse Square, Sharp, Linear]; Strength 1; Balance
  0.5
Outputs: Image, Matte, Edges

### Keying Screen (`KeyingScreen`)

Inputs: Smoothness 0
Outputs: Screen
- `tracking_object` (string)

### Chroma Key (`ChromaMatte`)

Inputs: Image (1,1,1,1); Key Color (1,1,1,1); Minimum 0.1745; Maximum 0.5236;
  Falloff 1
Outputs: Image, Matte

### Channel Key (`ChannelMatte`)

Inputs: Image (1,1,1,1); Minimum 0; Maximum 1; Color Space 'RGB' of [RGB, HSV,
  YUV, YCbCr]; RGB Key Channel 'G' of [R, G, B]; HSV Key Channel 'H' of [H, S,
  V]; YUV Key Channel 'V' of [Y, U, V]; YCbCr Key Channel 'Cr' of [Y, Cb, Cr];
  Limit Method 'Max' of [Single, Max]; RGB Limit Channel 'R' of [R, G, B]; HSV
  Limit Channel 'S' of [H, S, V]; YUV Limit Channel 'U' of [Y, U, V]; YCbCr
  Limit Channel 'Cb' of [Y, Cb, Cr]
Outputs: Image, Matte

### Color Key (`ColorMatte`)

Inputs: Image (1,1,1,1); Key Color (1,1,1,1); Hue 0.01; Saturation 0.1; Value
  0.1
Outputs: Image, Matte

### Color Spill (`ColorSpill`)

Inputs: Image (1,1,1,1); Factor 1; Spill Channel 'G' of [R, G, B]; Limit Method
  'Single' of [Single, Average]; Limit Channel 'R' of [R, G, B]; Limit Strength
  1; Use Spill Strength False; Strength (0,1,0,1)
Outputs: Image

### Difference Key (`DiffMatte`)

Inputs: Image 1 (1,1,1,1); Image 2 (1,1,1,1); Tolerance 0.1; Falloff 0.1
Outputs: Image, Matte

### Distance Key (`DistanceMatte`)

Inputs: Image (1,1,1,1); Key Color (1,1,1,1); Color Space 'RGB' of [RGB, YCC];
  Tolerance 0.1; Falloff 0.1
Outputs: Image, Matte

### Luminance Key (`LumaMatte`)

Inputs: Image (1,1,1,1); Minimum 0; Maximum 1
Outputs: Image, Matte

### Double Edge Mask (`DoubleEdgeMask`)

Inputs: Outer Mask 0.8; Inner Mask 0.8; Image Edges False; Only Inside Outer
  False
Outputs: Mask

### Box Mask (`BoxMask`)

Inputs: Operation 'Add' of [Add, Subtract, Multiply, Not]; Mask 0; Value 1;
  Position (0.5,0.5); Size (0.2,0.1); Rotation 0
Outputs: Mask

### Ellipse Mask (`EllipseMask`)

Inputs: Operation 'Add' of [Add, Subtract, Multiply, Not]; Mask 0; Value 1;
  Position (0.5,0.5); Size (0.2,0.1); Rotation 0
Outputs: Mask

### ID Mask (`IDMask`)

Inputs: ID value 1; Index 0; Anti-Alias False
Outputs: Alpha

### Mask (`Mask`)

Inputs: Size Source 'Scene Size' of [Scene Size, Fixed, Fixed/Scene]; Size X
  256; Size Y 256; Feather True; Motion Blur False; Samples 16; Shutter 0.5
Outputs: Mask

### Cryptomatte (Legacy) (`Cryptomatte`)

Inputs: Image (0,0,0,1); Crypto 00 (0.8,0.8,0.8,1); Crypto 01 (0.8,0.8,0.8,1);
  Crypto 02 (0.8,0.8,0.8,1)
Outputs: Image, Matte, Pick
- `matte_id` (string): List of object and material crypto IDs to include in
  matte
- `add` (float; default (1,1,1)): Add object or material to matte, by picking a
  color from the Pick output
- `remove` (float; default (1,1,1)): Remove object or material from matte, by
  picking a color from the Pick output

### Cryptomatte (`CryptomatteV2`)

Inputs: Image (0,0,0,1)
Outputs: Image, Matte, Pick
- `source` (enum; default RENDER) | RENDER, IMAGE: Where the Cryptomatte passes
  are loaded from
- `matte_id` (string): List of object and material crypto IDs to include in
  matte
- `add` (float; default (1,1,1)): Add object or material to matte, by picking a
  color from the Pick output
- `remove` (float; default (1,1,1)): Remove object or material from matte, by
  picking a color from the Pick output
- `layer_name` (enum; default CryptoObject) | CryptoObject, CryptoMaterial,
  CryptoAsset: What Cryptomatte layer is used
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

### Mask To SDF (`MaskToSDF`)

Inputs: Mask False
Outputs: SDF, Nearest Pixel

## Transforms and tracking

### Crop (`Crop`)

Inputs: Image (1,1,1,1); X 0; Y 0; Width 1920; Height 1080; Alpha Crop False
Outputs: Image

### Rotate (`Rotate`)

Inputs: Image (1,1,1,1); Angle 0; Interpolation 'Bilinear' of [Nearest,
  Bilinear, Bicubic, Anisotropic]; Extension X 'Clip' of [Clip, Extend,
  Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

### Scale (`Scale`)

Inputs: Image (1,1,1,1); Type 'Relative' of [Relative, Absolute, Scene Size,
  Render Size]; X 1; Y 1; Frame Type 'Stretch' of [Stretch, Fit, Crop];
  Interpolation 'Bilinear' of [Nearest, Bilinear, Bicubic, Anisotropic];
  Extension X 'Clip' of [Clip, Extend, Repeat]; Extension Y 'Clip' of [Clip,
  Extend, Repeat]
Outputs: Image

### Translate (`Translate`)

Inputs: Image (1,1,1,1); X 0; Y 0; Interpolation 'Bilinear' of [Nearest,
  Bilinear, Bicubic, Anisotropic]; Extension X 'Clip' of [Clip, Extend,
  Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

### Transform (`Transform`)

Inputs: Image (0.8,0.8,0.8,1); X 0; Y 0; Angle 0; Scale 1; Interpolation
  'Bilinear' of [Nearest, Bilinear, Bicubic, Anisotropic]; Extension X 'Clip'
  of [Clip, Extend, Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

### Flip (`Flip`)

Inputs: Image (1,1,1,1); Flip X False; Flip Y False
Outputs: Image

### Corner Pin (`CornerPin`)

Inputs: Image (1,1,1,1); Upper Left (0,1); Upper Right (1,1); Lower Left (0,0);
  Lower Right (1,0); Interpolation 'Bilinear' of [Nearest, Bilinear, Bicubic,
  Anisotropic]; Extension X 'Clip' of [Clip, Extend, Repeat]; Extension Y
  'Clip' of [Clip, Extend, Repeat]
Outputs: Image, Plane

### Plane Track Deform (`PlaneTrackDeform`)

Inputs: Image (0.8,0.8,0.8,1); Motion Blur False; Samples 16; Shutter 0.5
Outputs: Image, Plane
- `tracking_object` (string)
- `plane_track_name` (string)

### Movie Distortion (`MovieDistortion`)

Inputs: Image (0.8,0.8,0.8,1); Type 'Undistort' of [Undistort, Distort]
Outputs: Image

### Lens Distortion (`Lensdist`)

Inputs: Image (1,1,1,1); Type 'Radial' of [Radial, Horizontal]; Distortion 0;
  Dispersion 0; Jitter False; Fit False
Outputs: Image

### Stabilize 2D (`Stabilize`)

Inputs: Image (0.8,0.8,0.8,1); Frame 0; Invert False; Interpolation 'Bilinear'
  of [Nearest, Bilinear, Bicubic, Anisotropic]; Extension X 'Clip' of [Clip,
  Extend, Repeat]; Extension Y 'Clip' of [Clip, Extend, Repeat]
Outputs: Image

### Track Position (`TrackPos`)

Inputs: Mode 'Absolute' of [Absolute, Relative Start, Relative Frame, Absolute
  Frame]; Frame 0
Outputs: X, Y, Speed
- `tracking_object` (string)
- `track_name` (string)

### Relative To Pixel (`RelativeToPixel`)

Inputs: Value (0,0); Value 0; Image (0.8,0.8,0.8,1)
Outputs: Value, Value
- `data_type` (enum; default FLOAT) | FLOAT, VECTOR: The type of data
- `reference_dimension` (enum; default X) | PER_DIMENSION, X, Y, Greater,
  Smaller, Diagonal: Defines the dimension of the image that the relative value
  is in reference to

### Image Coordinates (`ImageCoordinates`)

Inputs: Image (0.8,0.8,0.8,1)
Outputs: Uniform, Normalized, Pixel

### Image Info (`ImageInfo`)

Inputs: Image (0.8,0.8,0.8,1)
Outputs: Dimensions, Resolution, Location, Rotation, Scale

### Sequencer Strip Info (`SequencerStripInfo`)

Outputs: Start Frame, End Frame, Location, Rotation, Scale

## Choosing

Re-read 2026-12-14: node names checked against `bpy` 5.3.1 (0
unknown of 18 listed) [S13921].

- A green or blue screen with a clean, evenly lit plate: the
  Keying node, then clean up (compositor-keying-masks.md).
- A subject that is not on a screen: a mask or rotoscoping; not a
  key, which pulls colour from skin and props.
- Moving, scaling or rotating a layer: Transform with the filter
  set (bicubic for stills); not repeated transforms, which soften.
- Camera or object tracking: the tracking nodes and clip tools
  (tracking-and-stabilisation.md); not hand-keyed position.
