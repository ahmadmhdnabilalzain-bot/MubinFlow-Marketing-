# After Effects: expressions, templates and the render queue

Verified: 2026-12-14 (Adobe's own Help pages on expression basics,
Motion Graphics templates and rendering read today; nothing was run
in After Effects here, which is a paid app and needs the owner's
licence).

Use when: a banner, lower third, social loop or data graphic is
animated for a client, or an editor must change the text or logo on
it without opening the project.
Not for: motion principles, easing and timing (see
[motion](../../../motion-design/SKILL.md)); the Arabic shaping limits
in animated text (see
[Arabic in motion](../../frameworks/arabic-in-motion.md)).

Map: expressions from "Expressions"; editor-proof templates from
"Essential Graphics and .mogrt"; output from "Render queue"; the
choice from "Choosing".

## Expressions

- An expression is a small piece of JavaScript that gives one
  property one value at one moment; a script tells the app to do
  something, an expression tells a property to do something [S15800].
- Add one with Alt-click (Windows) or Option-click (macOS) on the
  stopwatch. The value turns red while an expression is active; blue
  is the value before the expression [S15800].
- Every property has a pre-expression value (static or keyframed) and
  a post-expression value. The word `value` reads the first inside
  the expression, so `value+90` on a rotation keyframed 0 to 45
  animates 90 to 135 [S15800].
- `wiggle(2,30)` on position moves twice a second by up to 30 pixels;
  on a keyframed property it adds secondary motion on top. `time*40`
  turns a layer 40 degrees a second. `loopOut("cycle")` repeats the
  keyframes you drew to the end of the timeline [S15800].
- The pick whip links one property to another; one slider can drive
  many layers [S15800]. Maths on the end of a link rescales it:
  `/360*100` turns a 0 to 360 dial into 0 to 100 [S15800].
- Rule: keyframe the motion that carries meaning, expression the
  motion that is mechanical (loops, jitter, follow, counters).
  Starting point: one Slider Control on a null layer per number the
  client may change, and every expression reads that slider. When to
  depart: a one-off move that the client will never change is
  cheaper as three keyframes.
- Trap: wiggle uses random values, so two renders of an
  un-seeded wiggle differ; the same file can look different between
  the approved preview and the final. Fix with `seedRandom(1,true)`
  before it [judgment: the function is in Adobe's language reference,
  which was not read today; test on a copy].
- Trap: an expression on text that sets a tracking or position per
  letter breaks Arabic joining, because the letters are cut apart;
  animate whole words or lines for Arabic.

## Essential Graphics and .mogrt

- The Essential Graphics panel is a bucket of controls; only the
  properties you add to it can be changed by an editor in Premiere
  [S15801].
- Open a composition with Composition > Open in Essential Graphics.
  The Primary composition is the one in the panel; properties from a
  comp outside its hierarchy show red and do not work in the export,
  so nest that comp into the primary one [S15801].
- Supported controls: check box, colour, numeric slider, source text,
  2D point, 2D scale and angle; font family, style, size and faux
  styles can be exposed per text layer [S15801].
- Group controls, add comments for the editor, and set a poster
  frame with Set Poster Time; "Include video preview" adds a hover
  preview [S15801].
- Data-driven templates take CSV or TSV: each column gets a type, and
  the editor changes rows within the minimum and maximum you set.
  Adding the data group turns the linking expressions into static
  values that follow the source file when it changes outside the
  app [S15801].
- Replaceable media: drag the layer into the panel so an editor can
  swap a logo or clip [S15801; the replace-media page was found in
  search and not read].
- A .mogrt needs no After Effects on the editor's machine only if:
  the classic 3D renderer is used (not Cinema 4D or ray-traced); no
  Camera-Shake Deblur, Synthetic Aperture Color Finesse, Maxon
  CINEWARE, Puppet or Warp Stabilizer; no Dynamic Link footage;
  no FLV footage; no third-party plug-ins [S15801].
- Two export checkboxes only warn: fonts not on Adobe Fonts, and
  needs After Effects installed. They change nothing, so cancel,
  fix, export again [S15801].
- A .mogrt opens in After Effects as a project (File > Open Project);
  it extracts the assets and you re-export after editing [S15801].
- Rule: expose only what the brand allows to change: words, one
  colour from the palette, the logo. Starting point: five controls or
  fewer. When to depart: a data graphic that needs a row count.
- Trap: a font not on Adobe Fonts and not on the editor's machine
  falls back; the brand's licensed Arabic face may be exactly that.
  Check the font is on every editing machine, or outline the title.
- Trap: exposing a colour as a free picker lets the editor leave the
  palette; expose a drop-down built with expressions instead
  (Adobe documents drop-down lists from expressions) [S15801].

## Render queue

- The Render Queue is the main way out. A composition becomes a
  render item; Render Settings fix frame rate, duration, resolution
  and layer quality; the Output Module, applied after, fixes format,
  compression, cropping and whether to link the project [S15802].
- Add several output modules to one item to make several formats
  from one render [S15802].
- Use the Render Queue for a high-quality or alpha movie or an image
  sequence that goes to another editor or compositing artist; use Adobe Media
  Encoder for a compressed file for web, DVD or Blu-ray. The queue
  embeds a cut-down encoder [S15802].
- GPU effect rendering can differ slightly from CPU in an 8-bit
  project; set 16 or 32 bits per channel for accurate colour
  [S15802].
- Statuses: Unqueued, Queued, Needs Output, Failed (read the log),
  User Stopped, Done. A done item cannot be rendered again; duplicate
  it [S15802]. Alt/Option-click Stop restarts the same render; plain
  Stop lets you resume from the last good frame [S15802].
- Multi-Frame Rendering speeds long renders [S15802]. A disk that
  fills pauses the render [S15802].
- Default output module on new preferences is High Quality; set a
  template per deliverable and name it [S15802].
- Rule: render the master once to a high-quality intermediate, then
  make every delivery from it. Starting point: image sequence or a
  lossless movie for the master; H.264 only for the last step. When
  to depart: a single social clip that nobody will re-edit can go
  straight to H.264.
- Trap: the green bar is memory use, not progress; read Elapsed and
  Remaining. Trap: Caps Lock before rendering stops the panel
  redrawing and saves time on simple, long jobs [S15802].
- UAE detail: deliver on-screen safe areas and Arabic reading
  direction per [Arabic in motion](../../frameworks/arabic-in-motion.md);
  encode settings for each platform are in the ffmpeg and
  platform-specs packs, not here.

## Choosing

- A lower third a client's editor will reuse weekly: .mogrt with
  five controls. Not a flattened movie, because every name change
  would come back to you.
- A looping banner with mechanical motion: expressions and a master
  slider. Not hand keyframes, because a speed change means redoing
  every key.
- A one-off animated logo sting: keyframes, no template; a template
  costs more time than the client will ever recover.
- A data graphic updated monthly: CSV-driven template. Near
  alternative: code-rendered video, see the video packs, when the
  data is large.
- A final social clip: Render Queue master then Media Encoder. Not
  a straight H.264 export, because the next resize would re-compress.
