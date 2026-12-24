# Repository patterns: generated film looks, scroll sites, gated film

Verified: 2026-12-10, from repository files, in our own words

Use when a brief asks for a generated motion film, a scroll-driven page or
a multi-shot film and you want the patterns six public repositories use,
sorted into what to keep and what to leave. Not a spec sheet: model fields
change, so read the live page (the generation specialist's cookbook owns
them).
Where code does the job better, see [code or
generation](code-or-generation.md).

## 1. The ten looks and how to adapt one

- A public library names ten looks, each for a use [S72]:
  kinetic typography (announcements, offers); glass interface launch
  (software); product hyper-motion (food, drink, assembled parts);
  tropical product (drinks, skin care); exploded product (hardware);
  blueprint to building (property); hybrid 2D and 3D (education); flat
  vector explainer (apps, services); editorial collage (ideas, shorts);
  footage plus graphics (talking head, demos).
- The method is the useful part, not the prompts: start from the closest
  look's full original prompt, keep its motion and material techniques,
  and replace subject, story, copy, assets and claims [S72].
- Bind named fields before writing: brand, opening lines, labels, six
  thumbnails, chips, bridge line, benefit, final line, palette. Resolve
  every placeholder; none goes to the model [S72].
- One complete film in one request, all timed shots inside it; many
  shots are not many jobs. Split only after a verified limit, and say so
  [S72].
- Default for a new launch film: 15 seconds, 16:9, 30 fps, licensed
  instrumental music (no generated music in a client piece before the
  Scale plan) with matching effects, no narration unless asked [S72].
- Reference pictures are optional for type and abstract motion, but the
  film is still prepared first and never made from a prompt alone (5ax);
  real assets when a product's look must match; a style frame only to
  settle one named doubt. A style image must not silently become the first
  frame [S72].
- Fact-heavy films (charts, long exact lists, screenshots): a generated
  frame does not lock text or geometry. Decide before generating whether
  an exact overlay is composited afterwards, and say which words are
  exact [S72].
- A source built for 10 seconds and adapted to 15 needs a written retiming
  map; stretching holds in proportion is not retiming [S72].

## 2. Shot map and the meaning test

- Before writing, list per shot: time, what the viewer learns, evidence
  (a page and section, or a supplied fact), the picture or action shown,
  whether the asset exists, the exact copy, and any departure from the
  look [S72].
- Meaning test: hide the headline. What in the shot ties it to this
  product or claim? If only colour or logo, strengthen the action [S72].
- Benchmarks and numbers: name, version, systems compared, units and
  conditions; few claims in 15 seconds with time to read each [S72].
- Close recreation of a supplied clip: write a source-to-replacement map
  by beat (time, dominant object and coverage, framing, move direction and
  scale, transition, replacement). Keep duration, ratio, order, holds,
  type hierarchy, camera path; generate the new subject and lettering
  conditioned on the clip as a reference, not pixel-copy [S72].

## 3. Review against the brief

- Before generation read the look's fidelity checks and the preserve list.
- Inspect the file to the last frame, both sides of every transition,
  readable holds frame by frame, and the audio. Grade each requirement
  pass, fail or not inspected, with a time stamp [S72].
- Judge two things apart: does the takeaway land, and do the transitions
  connect. A handsome aimless film fails the first [S72].
- Check real duration, ratio and fps; native settings differ from export
  conversions [S72].
- Corrections by failure: wrong motion or missing shot, revise inside the
  full-film prompt or use a targeted edit; identity drift, fix the
  reference mapping; wrong text or chart, composite verified graphics;
  wrong music or sync, the audio route; wrong length, conform without
  breaking holds [S72].
- Retry bound: one corrective full-film generation or targeted edit, keep
  the first result, then report what remains [S72]. Our scoring sheet and
  [measuring a render](measuring-a-render.md) stay the final word.

## 4. Fast versus smooth, storyboard sheet, code motion

- Two flows: smooth and elegant (logo reveal, brand promo) or fast
  kinetic (launch, sport, fashion drop). Fast flow uses silhouettes,
  chrome figures or abstract 3D, not realistic people, and ends on a
  static logo hold of about 1, 2 or 2 to 3 seconds for 5, 10 or 15 second
  clips [S78].
- The storyboard is one sheet: a grid of six, eight or nine labelled
  panels in one picture, approved before the film; not six pictures [S78].
- Code motion (in HyperFrames) is the right tool when text must stay
  crisp and editable, colours exact, physics a slider; the file is the
  deliverable [S78]. An open-source studio does the same with HTML and CSS
  scenes whose words sit in named slots, so changing a line never rebuilds
  a scene, and renders locally [S76]. See [in code](in-code.md) and
  [HyperFrames](tool-hyperframes.md).
- A film made only of text cards on a flat ground reads as slides. Give
  each still a move that shows what its line points at (push to the
  detail, pan to the next thing); only the end card holds still [S76].

## 5. Scroll-driven pages

- The "3D scroll" effect is a canvas drawing numbered frames chosen by
  scroll progress, not a 3D library. The 3D comes from the clip [S73][S77].
- Pipeline: one hero still, one or two six-second clips from it, about 180
  frames each at 1600 px wide, a sticky stage inside a section 420 to 600
  viewport heights tall, progress = clamp(distance scrolled / (section
  height minus view height), 0, 1), frame index = round(progress x
  (frames minus 1)) [S73][S74].
- Footage contract: one continuous move without cuts; the hero centred
  with clean space around it for copy; a dark, seamless, low-detail
  background; slow even speed; locked exposure and white balance; the last
  frame different from the first so there is a payoff; no text or logo in
  the footage, all type is page text [S77].
- Journey shapes: one continuous film (default) or several connected legs
  (only when several worlds are needed). Each leg starts from the real
  last frame of the one before; check each seam played forward and
  backward for position, scale, light and direction [S77][S74].
- Pacing is separate from clip length: a six-second clip can span several
  screens of scrolling. Use a piecewise map (more distance for important
  motion, holds that map an interval to one frame so text can be read)
  [S74].
- Frame loading: draw the requested frame first, bound concurrent
  requests and memory, drop old work, release evicted images, retry with a
  limit, handle fast jumps, reverse, resize and dense screens [S74].
- Page rules: native scrolling, no scroll hijack; invisible layers never
  take clicks; text selectable and in reading order; a reduced-motion
  version and a skip; content in an editable file; forms with a real
  destination or marked demo; never "sent" when nothing was sent [S74].
- Mobile is composed, not shrunk: a fixed compact bar with brand and menu,
  a short hero (one line, one action, a scroll cue), a separate portrait
  animation of about 9:16 recomposed from the same story, 44 px touch
  targets, safe-area insets [S74]. See [vertical
  composition](vertical-composition.md).
- Weight: a budget for all clips (the vendor suggests about 32 MiB desktop
  and 16 MiB mobile; shorten or re-encode before raising) [S77]. A frame
  command used by one prompt set: 18 fps, 1280 px wide, WebP at quality 78,
  numbered from zero; adapt to measured transfer [S74]. See [reduced
  motion and weight](reduced-motion-and-lottie-weight.md).
- Present a Visual Story table before production: scene, what happens,
  page copy, including transition rows marked "no copy, let the motion
  lead"; then how scrolling brings in, holds and removes each line [S74].
- Gotchas: a headless screenshot of a sticky canvas can be blank (sample
  pixels, view in a real browser); a quick local server dies when idle;
  a false moderation flag on abstract subjects (reword to product context,
  or move that clip to a more lenient model) [S73].
- Variants without new generation: a hue shift of the still or frames, only
  for colourways the client really sells [S73][judgment].

## 6. One technique per page

- When the default scroll film is not wanted, pick one mechanic that acts
  out the idea: single hero scrub; chaptered long scrub; product turntable
  from multi-angle shots; cut-out parallax layers; a grade shift under the
  cursor; a 3D subject in the page; displacement on hover; particle
  dissolve; mask reveal; horizontal rail; sticky stacks; kinetic type
  [S77].
- Banned as the main idea: an ambient loop alone, generic fades, particles
  behind text with no interaction, marquee strips, tilt on hover [S77].
- Ledger: before a build, list the last build's palette, type pairing,
  hero layout, technique, button style and corner language; differ on at
  least four so builds do not become siblings [S77].
- Every technique shows a finished first frame without script, has a still
  fallback for reduced motion, and a declared mobile version [S77].

## 7. Gated film production

- Seven steps in order: set the stack; make the folders (assets, prompts,
  generations, selects); break the script into scene tables and shot
  cards; make the reference board; make a passport for each asset;
  stress-test; write the shot prompt [S75].
- A shot card has three lanes and 22 fields (identity, direction, camera
  and edit); one action per clip; dialogue verbatim [S75].
- Reference board: every picture carries a caption naming what is taken
  from it; a liked picture without a caption is discarded [S75].
- Passport: one asset, one descriptor in full prose, never shortened; the
  reference sheet on neutral grey in five views (front, three quarters,
  profile, back, close); every state (wet, hurt) a separate asset with its
  own row [S75].
- Stress test with cheap stills: different angles and shot sizes, the real
  light of the asset's scenes, a two-shot beside each co-star; a character
  needs ten of ten, a place or prop needs the client's own approval; any miss
  keeps it draft [S75].
- Gate: no scene starts while any asset in it is not locked [S75].
- The shot prompt has fifteen blocks in a fixed order: scene context with
  exact headcount; references; location map in metres; first-frame
  blocking; format; one lens; camera body; action timing in 0.3 to 0.8
  second beats; physics; light; audio; acting; style with a 60:30:10
  colour line; quality bar; positive constraints. The descriptor is
  pasted verbatim; no negative-prompt block [S75].
- Iterate by changing one line a version; log each take; only accepted
  takes reach the edit; at ten to fifteen tries simplify the shot [S75].
- Take from it for our generation plan: the lock gate, the one-line-change
  rule and the selects-only edit; leave the folder names.

## 8. Ad craft notes from prompt packs

- Hook inside two seconds; a pattern per format (problem flash, impossible
  interface, one-click result; slow reveal, macro texture for luxury;
  flash compare, reverse morph for before and after) [S79].
- Platform notes: vertical short video, hook by 1.5 to 2 s, text inside
  the middle 80 per cent, bottom fifth covered by the app; the cover frame
  works as a grid image; 16:9 on LinkedIn or YouTube, with proof text
  [S79][judgment].
- Luxury restraint: 40 to 60 per cent empty frame, camera at a fraction of
  normal speed, near-monochrome palette, silence or one note [S79].
- Software: never a flat screenshot; show the interface working, with
  click and swish sounds timed to it [S79]. See [product and hook
  frame](product-and-hook-frame.md).

## What to leave

- Reverse-engineered consumer back ends and cookie-based sessions; any
  referral link; prompts that name real brands as the target look; claims
  of sales or value in a title [S74][judgment].
- Original prompts that carry client names or speech: reference data only;
  we copy no long text.

Our other files: [templates and systems](templates-and-systems.md),
[transitions](transitions.md), [restraint](restraint.md).

## Choosing

- Which look: choose by the product's character and the audience; if
  none of the ten looks fits, write a one-line look, test two frames,
  and record why the nearest look was rejected.
- Scroll page or film: a scroll-driven page when the viewer chooses the
  pace and the content is a story or a product tour; a film when the
  pace is fixed and the piece will be shared out of context.
- Gated film production: gate a multi-shot film at brief, shot map,
  first frames and cut; skip gates for a single short shot.
- One technique per page: pick the technique the brief needs; two
  techniques on one page compete.
- Keep or leave: keep structure (shot map, meaning test, review against
  the brief); leave model fields and prompts that change with each
  release, read live from the generation specialist's cookbook.

Traps: adopting a repository's licence terms with its patterns; a
shot map without a meaning test; a scroll page that needs a pause
control and has none.
