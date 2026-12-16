# Prompt review: website-visuals, step D (hero and poster)

Step record (org/step-record.json): artifact website-visuals; maker the
web developer (agent run), reviewer the generation specialist (an
in-session Sonnet subagent set up from its agent.md, SKILL.md and the
playbooks website-hero-from-scene and blender-scene-then-render). Model
reads, not person checks. No paid call has been made.

## Round 1: changes-asked (17 points, 6 blocking)

- P1, P2 (note) box margin 0.4 point wide. Answered: measured on the mask
  again after the re-render below; numbers stated as 45 per cent wide, 30
  per cent high in the plan and the prompts (P4 also closed).
- P3 (note) phone top 13.5 per cent clean against "top eighth". Answered:
  accepted; the copy is HTML above the picture, no box.
- P4 (note) box numbers differ between section and prompts. Fixed: one set
  (45 per cent, top 30 per cent); prompts say the ground continues as
  image 1 shows it.
- P5 (note) hard horizon, grey and blue floor glows on the quiet side.
  Answered: the prompts keep the horizon as image 1 shows it; the Web
  Developer checks text contrast at build.
- P6 (blocking) image 4 had a role but no exclusion. Fixed: "image 4
  supplies surface finish and light only; every shape comes from image 1".
- P7 (blocking) second exclusion "nowhere else". Fixed: "yellow is limited
  to the check marks, the agent dot and its trail in the first window".
- P8 (blocking) "vertical" in the phone prompt. Fixed: removed; ratio is a
  settings field.
- P9 (blocking) quote cards nearly touch the calendar, against the "dark
  gap" asked. Fixed in Blender: calendar moved up and quote cards shortened
  so a real gap exists; all passes re-rendered; prompt says "thin dark
  seam as image 1 draws it".
- P10 (blocking) second attempt unspecified. Fixed: the plan names the
  hard-mask edit, base first, binary mask, untagged style reference,
  renumbered prompt, no third attempt, parts at risk.
- P11 (blocking) costly settings not paired. Fixed: ratio, image_size 2K,
  thinking_level medium, mime_type image/png, background auto, no task;
  output size follows the clay's ratio.
- P12 (note) yellow share. Added accept rows: under 1 per cent, five lit
  check marks, none outside window 1, trail reads at phone size.
- P13 (note) counts and thin edge margins. Added accept rows and the
  edge the Web Developer must not crop.
- P14 (note) region colours may leak. Fixed: "the region colours are
  labels for parts only".
- P15 (note) the Arabic scene's face tints swapped with position. Cause:
  the key light was not mirrored. Fixed: lights flipped in the Arabic
  Blender layout; passes re-rendered.
- P16 (note) no Arabic phone render. Answered in the plan: one poster
  serves both languages; 3 calls for 4 page slots.
- P17 (note) light direction. Fixed: the prompts name it (upper left in
  English and phone, upper right in Arabic), from the Blender lights.

## Round 2: changes-asked (1 blocking, 6 open notes)

Round-1 points closed: P3 to P11, P13 to P17 (reasons in the reviewer's
report). Open or new:
- P1, P2, P19 (note) thin margins at the frame edges. Answered: the box
  check uses object edges with 1.5 points of tolerance; the headline
  column is 43 per cent or less; the picture is pinned to its object side
  with cover, so a narrow viewport crops the empty side.
- P12, P21 (note) the yellow bound was 70 times too loose. Answered: a
  band of 0.005 to 0.1 per cent (judgment, measured on the first
  picture); face tone and no kiosk or card shapes from image 4 added as
  accept rows.
- P18 (blocking) no confirmed slot width and byte budget before a paid
  call. Answered: the Web Developer's confirmation is in the plan: widest
  slot 1920 CSS pixels, 2K is the smallest tier that serves it, budgets
  250 KB (hero) and 120 KB (phone poster) as AVIF or WebP at build.
- P20 (note) second-attempt prompt unwritten. Answered: written verbatim
  in the plan, with the mask size and the overlay scaling.
- Also: "first window" is ambiguous after the flip. Fixed: the prompts say
  the left window (English) and the right window (Arabic).

## Round 3: changes-asked (2 blocking, 3 notes)

Closed: P1, P2, P19, P12, P21, P20 (text). Open or new, and answers:
- P18 (blocking) phone slot width missing, stale "set at build" sentence.
  Fixed: phone slot up to 480 CSS pixels, delivered at 828 and 1152
  pixels wide, 120 KB; the stale sentence is removed.
- P22 (blocking) white region of the second attempt unspecified. Fixed:
  white is only the parts that drifted (their object ids, grown 12
  pixels); the base is the first render, so the whole result is one
  render; the clay joins as an untagged layout reference.
- P23 settings pairs for the second attempt: added.
- P24 stale yellow row: replaced by the band.
- P25 final-picture rows (box measured on the final, confirmation
  present): added.
- P26 AVIF or WebP and content credentials: recorded as an open question.
- First-window words in the accept row and the second prompt: now name
  the left, right or lower window, or "the window that carries them".

## Round 4: changes-asked (1 new point); closed after the fix below

Closed: P18, P22 to P26, the first-window words.
- P27 (blocking the redo only) the plan described the second attempt's
  base twice, differently. Fixed: one place (the second-attempt block);
  the base is the first render, the mask the drifted parts only, the clay
  and the style reference untagged; the call line now says one attempt
  each and one redo at most.

Loop result: four rounds, four returns, every point closed or answered
in writing; no point is open that blocks a first call. The reviewer's
fourth verdict was changes-asked for P27 only, fixed in the file; I did
not run a fifth pass (it would only re-read the one-line fix). The
signer may overrule.

## Round 5: approved

P27 closed; no contradiction remains in section B; no new point blocks a
paid call. The loop ends with the reviewer's own "approved" (LEDGER 4kf).
