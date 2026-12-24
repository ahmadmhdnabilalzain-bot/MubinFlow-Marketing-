# Cycles renders for the cut: sample subsets and motion blur

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a rendered shot from Blender Cycles comes in as several
partial renders, or arrives with motion blur that looks wrong against
the plate. Settings and values are in the [Cycles settings](
../../blender/cycles-settings.md); this file is what the editor checks.
Blender 5.3 manual read today [S35461] [S35462] [S35463].

When you need X, read from the line of Y:
- Joining partial frames: "Sample subset merge".
- A blur fault: "Motion blur failures".
- What to ask the renderer for: "Questions to ask".

## Sample subset merge

Used to split one frame's samples over machines. The recipe [S35461]:
1. On every machine set (Max) Samples to the total, e.g. 2048.
2. Turn Denoise off on every machine.
3. Turn Sample Subset on. Machine 1: Offset 0, Length 1024. Machine 2:
   Offset 1024, Length 1024.
4. Render each as an EXR, then merge in the Python console with
   `bpy.ops.cycles.merge_images(input_filepath1=r"1.exr",
   input_filepath2=r"2.exr", output_filepath=r"combined.exr")`.
5. Denoise after the merge, if at all. [judgment]
Faults:
- Max Samples differs between machines: the subsets get incompatible
  noise and the merge is worse than either. Reject, re-render.
- Offsets not contiguous (a gap or overlap): the merged sample count
  is not the total. Check offset plus length equals the next offset.
  [judgment]
- Denoised subsets merged: the pattern shows as blotches. Re-render.
- The operator takes two inputs: merge three or more in a chain, and
  name each file with its offset. [judgment]
Done when the merged frame is one file, its samples sum to the planned
total and it is looked at at full size.

## Motion blur failures

From the Cycles manual [S35462] [S35463]:
- Orthographic cameras: camera motion blur does not work. Blur must
  come from object motion, or be added in the compositor.
- Lights are treated as stationary in world space: a light that moves
  with the camera produces false blur. Parent-moving a rig with its
  lights gives smeared reflections. Ask for lights unparented.
- Particles and physics must be baked, or blur is wrong or differs
  between frames, and a re-render does not match the first.
- Deformation blur needs steady topology. Animated Booleans,
  Deformation before Edge Split, Remesh, Skin or Decimate modifiers
  break it; the renderer must switch Deformation off for those
  objects, and the object then shows no blur.
- The per-object switch affects only that object's own motion: camera
  motion and a changing focal length still blur.
- Steps: the real count is 2 to the power (steps minus 1); more steps
  cost memory. A fast curve with too few steps shows straight
  segments in the blur.
- Shutter: Shutter Time 1.0 blurs over a whole frame; the position
  (Start, Center, End) moves the blur earlier or later against the
  frame. A plate shot at 180 degrees is 0.5. Rolling Shutter is a
  separate effect.
- Blur is baked in. A render later slowed down shows long streaks and
  a speed-up shows too little: render at the final speed. [judgment]

## Questions to ask
1. Samples, subset offsets and lengths, denoise state.
2. Camera type, shutter time and position, steps, Deformation per
   object, baked physics, lights parented to the camera or not.
3. The frame rate of the plate it is to sit beside.
Link back to the [faults](generated-faults.md) when a frame shows a
fault, and to the compositor for added blur.
