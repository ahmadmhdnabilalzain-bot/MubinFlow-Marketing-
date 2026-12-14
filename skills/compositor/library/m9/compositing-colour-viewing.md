# Colour in the compositor: view, working space and data

Verified: 2026-12-14

When you need X, read from the line of Y:
- A merge looks wrong on screen but the numbers are right: "Trap".
- Which colour space for which file: "Rule" and "Roles".
- What the view does to a number: "Numbers that ran here".
- Which setup for which brief: "## Choosing".

## What it is

Three things must not be confused: the working space (the numbers the
nodes compute on), the view (what the monitor shows: a transform of
those numbers, no change to them) and the file space (how a file was
encoded). OpenColorIO holds them in a config: colour spaces, roles
(named jobs such as scene_linear, compositing_log, data) and displays
with views [S10802]. The built-in CG config for ACES needs no LUT
files and is based on ACES 2.1 [S10803].

## Rule

Rule: composite in scene-linear (ACEScg here); read every file through
its own input transform; look through one view; write through the
output transform the delivery names. Data (mattes, depth, normals,
ids) is read as Raw: no transform [S10802].
Start: the CG config; displays "sRGB - Display" for a screen check and
a Rec.1886 or P3 display only on a calibrated monitor; the view
"ACES 2.0 - SDR 100 nits (Rec.709)" for a picture, "Raw" to see data.
Depart when: the client's pipeline is another config (use theirs and
record its name and version); the job is a stills pass in sRGB
(see `playbooks/stills-pass.md`).
Trap: grading or keying in a log space (compositing_log, ACEScct)
without knowing: a blur, a merge or a scale there is not light-correct.
Do despill and colour correction where the tool expects; do blurs,
merges, transforms, glows and motion blur in scene-linear.
Trap: pulling a key from the viewed image and applying it to linear
data: the edge falls in the wrong place. Pull and judge on the same
space, then view.
Trap: a mask or depth pass read as sRGB, then "looks fine" and is
silently bent. Set data files to Raw and say so in the pass.

## Roles that matter in a composite

- scene_linear: the working space; matte_paint and compositing_log:
  spaces to paint or pull keys in when a tool needs a log curve;
  data: files with no colour (matte, depth, ids); color_picking: where
  a picked swatch is read [S10802].

## Numbers that ran here

Ran here (OpenColorIO 2.6 Python, built-in config
`cg-config-v5.0.0_aces-v2.1_ocio-v2.6`, 25 colour spaces, default
display "sRGB - Display", scene_linear role = ACEScg):
- Views on that display: "ACES 2.0 - SDR 100 nits (Rec.709)",
  "Un-tone-mapped", "Video (colorimetric)", "Raw".
- ACEScg 0, 0.18, 1.0, 4.0 through each view gave: tone-mapped
  view 0, 0.349, 0.707, 0.900; un-tone-mapped and video views 0,
  0.461, 1.0, 1.825; Raw 0, 0.18, 1.0, 4.0. A value of 4.0 is a bright
  highlight; the tone-mapped view rolls it to 0.90, the un-tone-mapped
  view shows 1.82 (clipped on a normal screen).
- 0.18 in scene-linear is 0.4136 in ACEScct; 1.0 is 0.5548; 16.0 is
  0.7831. sRGB-encoded 0.5 is 0.214 in ACEScg.
- Consequence: the same composite looks different through each view,
  and a "clipped" highlight may only be the view. Check with the
  un-tone-mapped view before blaming the grade; deliver through the
  view the delivery names.
- Not run: no node-graph tool opened; the config API only. Other
  configs (the studio config, a vendor's) were not read.

## Choosing

- Fits: any job where files pass between Blender, Nuke, Fusion,
  Natron or After Effects: one config, one working space, written down.
- Fits: a cinema job (`frameworks/cinema-delivery-exr-acescg.md`).
- Does not fit: a quick social cut from phone footage with no CG; a
  display-referred sRGB comp is faster and the risk is small; say so.
- Near alternative: the app's own colour management (Resolve's, After
  Effects' linear toggle): use when one app does the whole job.
  Not for a hand-off: the next person cannot read it.
- The profession's practice, not a standard; the config is the
  agreement between tools.
