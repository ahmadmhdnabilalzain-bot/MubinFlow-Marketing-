# Review loop record

Reviewer: in-session subagent set up as the quality-reviewer agent,
given only the films, stills, idea and grade. Films on RTX 4090.

## Round 1 (English, desktop 1440x900 and phone 390x844)

- Films: page 1440 and 390; gpu true (RTX 4090). Local files only.
- References: lusion.co, stripe.com, maxmilkin.com (1440x900, gpu true).
- Grade claimed: weekend.
- Verdict: fix, rubric level 2.
- Critique, first five defects: (1) art is a stand-in: block M, ring
  from planes, orb, no material or light from the thread; (2) the idea
  "you choose where it lands" has no interaction; (3) text collides
  with scene and header, ghost layer behind hero; (4) three equal
  beats, dead black screens, no proof; (5) phone: scene shrunk then
  lost, dim station near invisible.
- Also: tracked caps eyebrows, 01..08 numbering on non-steps, long
  headlines, small low-contrast "Coming soon", oversized footer name.
- Kept: hero headline and sector row, dashed dim thread, one accent.

### Fixes after round 1 (made for round 2)
Authored station.glb from the studio (Blender), bloom, shadows, real
materials, click and hover on lit stations, pinned chooser, shorter
headlines, no numbering or tracked caps, header scrim, RTL camera
path, phone scrim. Not fixed: no product evidence exists to show.

## Round 2 (English, desktop 1440x900 and phone 390x844)

- Films: page 1440 and 390, gpu true (RTX 4090); same three references.
- Grade claimed: agency-scale (station.glb authored on the GPU studio).
- Verdict: fix, rubric level 3 (level 2 where ghost text counts).
- Critique, five defects: (1) the poster fallback image held a stray
  picture of the footer, which showed through the hero at load (a bug
  in how the poster was captured); (2) bloom over-driven, lit station
  burnt out and text over it unreadable; (3) unlit stations and thread
  look unfinished: olive and navy, dashed grey thread, blocky ring;
  (4) no product shown, the coming-soon list repeats the hero row;
  (5) the pinned chooser covers list rows, two sections on screen.
- Grade note from the reviewer: the claim half-holds; the file is
  authored but the visible finish reads level 3.

### Fixes after round 2 (made for round 3)
Poster re-captured without text (it had held a picture of the
footer); bloom lowered; unlit stations and thread recoloured from the
lit material; the "more sectors" list that repeated the hero row cut;
chooser moved to the bottom corner; soft text scrim on desktop.

## Round 3 (English and Arabic, desktop and phone)

- Films: EN 1440, EN 390, AR 1440, AR 390; gpu true (RTX 4090);
  references the same three.
- Grade claimed: agency-scale.
- Verdict: fix, rubric level 3 (high end).
- Critique, five defects: (1) "you choose where it lands" is told, not
  shown: straight thread, eight identical stations; (2) bloom clips the
  lit station, unlit rings olive and faceted; (3) dead beats and the
  chooser shown three times; (4) text under the thread, header
  translucent so text overprints the wordmark; (5) phone is a squeezed
  desktop, timid headline, empty phone beats.
- Reviewer on Arabic: composed, not mirrored; no stop seen.

### Fixes after round 3 (made for round 4)
Curved thread that fades after the two live stations; bloom lowered;
near-solid header; chooser only after the hero; larger phone
headline, shorter phone beats; unlit stations recoloured.

## Round 4 (English and Arabic, desktop and phone)

- Films: EN 1440, EN 390, AR 1440, AR 390; gpu true (RTX 4090);
  same references.
- Grade claimed: agency-scale.
- Verdict: fix, rubric level 3 with a stop on phone.
- Critique, five defects: (1) phone: the station sat over the live
  links in the hero grid (covered content); (2) the payoff is missing:
  the six unlit stations are never seen together, the thread tail
  fades to near-black; (3) the five-word headline breaks the four-word
  limit and wraps badly; (4) headline glyphs ghost under the header,
  thread crosses the chooser row, Arabic beat copy over bright mesh;
  (5) beats 2 to 4 share one composition. (The reviewer judged the
  action buttons 28 px high from reduced stills; they are 56 px.)
- Reviewer on Arabic: hero is the best frame of either language;
  composed right to left, not mirrored.

### Fixes after round 4 (made for round 5)
Headline now "One flow. Eight sectors." (Arabic: "مسار واحد. ثمانية
قطاعات."); last beat pulls back to show all eight stations, two lit
and six dim; thread tail fades to a dim line, not black; the hero
sector row sits on a plate so nothing runs under the links; header
solid behind the text; hero sizes for phone.

## Round 5 (English and Arabic, desktop and phone)

- Films: EN 1440, EN 390, AR 1440, AR 390; gpu true (RTX 4090).
- Grade claimed: agency-scale (authored station.glb exists; reviewer:
  met as a file, not as a level).
- Verdict: fix, rubric level 3 (idea above the finish).
- Critique, five defects: (1) one station cloned, eight never shown at
  once (the pull-back showed five); (2) art finish below the reference:
  bloom blob, olive unlit rings, glossy orb; (3) gold on dark is the
  Gulf default (S2); (4) one composition every beat, no scale moment;
  (5) collisions: label on the station base, mesh under list rows,
  phone void, Arabic headline orphan, "SEO and GEO" bidi glue.

## Status

Five rounds recorded, all `fix`. No round ended `accept`. By the
lead's instruction (no more scene-polish rounds) the loop stops here;
the art direction moves to concept pictures (PICTURES.md).

## Round 6 onward: the R1 page (English and Arabic)

Context: the owner chose R1 (product screens); the hero is the R1
picture, the live scene below was reskinned to match (matte ink windows,
thin thread, no bloom). Gates run on the built page:

- Quality-reviewer subagent on the pictures: first `fixes-needed` (one
  check mark missing in Arabic), fixed, re-run PASS.
- CRO subagent: round 1 fixes-needed, round 2 PASS. SEO subagent: round 1
  fixes-needed, round 2 PASS.
- Creative director (Gemini, kit web): round 1 RETURN, direction checks
  r2a RETURN, r2b RETURN, r3 RETURN. By the lead's decision after three
  returns (two open points: Arabic thread anchor, yellow across the
  Insurance window) both were fixed free: thread stops at the Marketing
  station, mirrored anchor retuned so it ends on the dot.
- Creative director (Gemini, kit film, GPU films): round 1 RETURN (pill
  over the light footer, header bleed, phone order, Insurance window crop,
  Arabic footer wrapping), round 2 RETURN (pill still over the footer
  by a few frames, Insurance window edge crop, footer company name at 390
  clipped by my own no-wrap rule). After two returns the loop stopped, as
  the lead set. Fixes made after round 2, not re-reviewed by the CD:
  pill margin 150 px, scene view offset 0.24, no-wrap scoped to the
  Arabic colophon only. Final films f3 in compare/ (gpu true, RTX 4090).

Honest status: no round ended `accept`. The last CD verdict is RETURN.
