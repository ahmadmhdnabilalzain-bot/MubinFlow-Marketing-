# Questions (M13, part 2): web-developer

Answer from the pack alone. Files are under
skills/web-developer/library/m13/ unless stated.

### Q19
Level: senior. Where does a model-viewer page weigh most, and what do you do?

Expected: The script: 1,069,272 bytes raw, 289,766 gzip; load it late with a
  poster first.

File: ar-and-model-viewer.md


### Q20
Level: senior. Search results must show the products. Client fetch or server?

Expected: Server or build render; client fetch hides content from crawlers.

File: js-modules-and-client-data.md


### Q21
Level: senior. Two modules import each other and one throws. What happened and
the fix?

Expected: A `const` was read before it existed (ReferenceError); move shared
  code to a third file.

File: js-modules-and-client-data.md


### Q22
Level: senior. A search box fires fast and shows old results. Fix?

Expected: Abort stale requests with `AbortController` and ignore `AbortError`;
  key the cache on all inputs.

File: js-modules-and-client-data.md


### Q23
Level: expert. A display font shifts the hero on swap. Fix without removing
the font?

Expected: Use `optional` with a preload, or match fallback metrics; do not
  change only the display value.

File: fluid-type-and-fonts.md


### Q24
Level: expert. `fluid-type.mjs 16 48 320 1440` fails. Why, and what
changes?

Expected: Ratio 3 exceeds 2.5; raise the min or lower the max; the zoom risk
  is the ratio of ends.

File: fluid-type-and-fonts.md


### Q25
Level: expert. Headless Chrome showed the context running before any click.
What do you conclude?

Expected: Headless did not reproduce the suspended state; build to the
  documented rule and test on a real phone.

File: web-audio.md


### Q26
Level: expert. Desktop test of an AR page is green. What does it prove?

Expected: The viewer loads and the fallback works; `canActivateAR` was false;
  AR needs real iOS and ARCore phones.

File: ar-and-model-viewer.md


### Q27
Level: expert. Where does `staleTime: 'static'` differ from `Infinity`?

Expected: `Infinity` allows manual invalidation to refetch; `'static'` blocks
  even that.

File: js-modules-and-client-data.md


### Q28
Level: expert. A client likes a no-code 3D tool's export. How do you decide?
(selection)

Expected: Rebuild the look on a lower rung or use the export only if the owner
  accepts its licence; read the licence and plan on the day.

File: technique-choice.md


### Q29
Level: expert. An AR sofa looks tiny in AR but right in 3D. Cause and test?

Expected: Wrong units: the model must be in metres; check with a 1 m cube on a
  phone.

File: ar-and-model-viewer.md


### Q30
Level: expert. Why create one AudioContext and decode cues once?

Expected: A context per click piles nodes and memory; decoding per play adds
  latency; buffers are precise for short cues.

File: web-audio.md


### Q31
Level: expert. Sound is the only signal for a successful action. Review
comment?

Expected: Pair it with a visual change; never information by sound alone.

File: web-audio.md


### Q32
Level: expert. A scroll story has a fixed camera path. Technique and why not a
live scene? (selection)

Expected: Frame sequence or video scrub; a live camera only if the object must
  react, saving weight and fallback work.

File: technique-choice.md


### Q33
Level: expert. An Arabic headline looks small beside the English. What do you
change?

Expected: Give Arabic its own clamp, about 15 percent larger here, or a taller
  x-height face; tag [judgment] and test.

File: fluid-type-and-fonts.md


### Q34
Level: expert. Which bars must a 3D or motion effect meet before sign-off?

Expected: Technique named with rung and fallback, reduced-motion and removed-
  scene pages work, heaviest weight on the budget sheet.

File: technique-choice.md

### Q35
Level: senior. A hero scatters a pile of spheres from the cursor. Which
approach, and why not keyframes? (selection)

Expected: Rapier with a few hundred primitive bodies, loaded late;
  keyframes cannot react to the pointer.

File: physics-on-the-web.md


### Q36
Level: expert. Why step physics at a fixed 1/60 s with an accumulator?

Expected: Frame-delta steps simulate differently at 30 and 120 Hz;
  fixed steps keep results the same, with a cap of 3 steps a frame.

File: physics-on-the-web.md

