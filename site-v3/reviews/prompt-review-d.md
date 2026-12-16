# Prompt review: PICTURES.md section D (five hero concepts)

Reviewer: the generation specialist (an in-session Sonnet subagent set up
from agent.md, SKILL.md, plan-review.md, before-submit.md and the
playbooks website-hero-from-scene and picture-prompt). Scope: D2 to D5,
their settings, references and accept rows. D1 is not generated. Method:
docs/standards/hand-offs.md, "Points, rounds and returns". I viewed
owner-1.jpg, owner-3.jpg and owner-r1.jpg. No paid call has been made.
Tool run: `node tools/check-picture-plan.mjs site-v3/PICTURES.md` says
"plan ok" (it checks sizes only, not wording).

## Round 1: changes-asked (12 points, 6 blocking)

### Blocking

- P1 (blocking) D2 to D5. The exclusion for images 1 and 2 is missing.
  Their role is "material finish, depth and light quality only", but
  nothing stops colour, shape, flag or words. Both are green, owner-1
  has a UAE flag and "WPS .SIF VERIFIED", "PAYROLL AED 15,166.67",
  "HR & PEOPLE"; owner-3 has the same payroll words. A reference with a
  role but no exclusion is a broken rule (references-and-consistency,
  before-submit "References"). The "no green" rule sits in the section
  intro only, so the model never reads it. Fix: in all four prompts
  replace "Images 1 and 2 supply material finish, depth and light
  quality only." with:
  "Images 1 and 2 supply only the polish of the materials, the depth and
  the quality of the rim light. Every shape, card, word and colour in
  this picture comes from the text here; any green in images 1 and 2
  becomes warm yellow."
- P2 (blocking) D2 to D5. Images 1 and 2 are whole web pages: menu bar,
  logo, a headline and two buttons sit exactly on the left side that
  must stay empty (owner-3 puts the headline at left; owner-1 centres it
  at the top, inside the top 30 per cent). The model may copy that page
  layout. Fix, two parts. (a) Add to the same sentence: "Take nothing
  from their page: no menu bar, headline, button or logo." (b) Best, and
  cheap: before the call, crop the references to the object only (owner-1
  the cube and cards, owner-3 the ribbon and cards; docs/references stays
  as is, crops go beside the plan) and name the crops in the References
  line. Crops also drop the blurred patches that hide the claim lines.
- P3 (blocking) D3 and D5 (D4 and D2 by degree). The text-safe box is
  stated as a band of ground but the subject's extent is not. D3 says
  "fills the right 60 per cent", which starts at 40 per cent and overlaps
  the 45 per cent quiet side. D2, D4 and D5 say only "right half" or
  "right 55 per cent", with no height limit, so a tall figure of eight,
  a close card or upright slabs can climb into the top 30 per cent. The
  quiet zone is the union of left 45 and top 30, so the subject must
  live in the lower right block. Fix: delete the width phrase in each
  subject sentence ("fills the right 60 per cent of the frame", "In the
  right half of the frame", "Across the right 55 per cent of the frame")
  and put after the first sentence of each prompt:
  "The whole subject, with its glow and light dots, sits inside the lower
  right of the frame, from 45 per cent to 98 per cent of the width and
  from 32 per cent to 95 per cent of the height."
  and change the closing quiet sentence to end: "...steady in tone, the
  floor continuing across it as the same deep ink." (D2, D5 have a floor;
  without this the polished floor can show a horizon on the quiet side,
  as P5 of the first prompt review found.)
- P4 (blocking) D3 and D5. Exact counts: "eight glass modules in two rows
  of four", "the six other modules", "seven slim upright glass slabs".
  The before-submit check says a count above three, or an exact count,
  is absent, and the pack notes the model does not always give the number
  asked for. No accept row tests a count, so a wrong count fails the
  picture with no row to say so. "Six" also states a number of coming
  sectors; if that number is not signed, the picture promises it. Fix
  D3: replace "carries eight glass modules in two rows of four, like an
  architect's table model" with "carries a tidy grid of glass modules in
  two rows, like an architect's table model"; replace "The six other
  modules are shorter" with "All the other modules are shorter". Fix D5:
  replace "seven slim upright glass slabs stand" with "a row of slim
  upright glass slabs stands". Add to the accept rows: "(8) counts are
  not judged: any grid of five or more dark modules in D3, any row of
  five or more slabs in D5 passes."
- P5 (blocking) D2 to D5. Unlisted small text. Gemini fills cards with
  tiny lines that read as words, and both references do it. Accept row 4
  ("every word spelled right") then fails on words nobody asked for, and
  no redo is allowed. Fix, one positive sentence in each prompt, before
  the reference sentence: "Apart from the quoted words, every line on a
  card is a plain soft grey bar, never letters." (D2: "Apart from the
  quoted words ...", D4 the same, D5 the same.)
- P6 (blocking) D4 and accept row 2. Row 2 says "both products are
  named". D4 never names Marketing: its front card is titled "New post"
  and only the blurred card behind says "Insurance Brokers", which will
  not be legible at the blur. The row cannot pass as written. Fix the D4
  prompt: replace `it shows a small post preview as a soft warm gradient
  with the title "New post", and a button reading "Approve"` with `it is
  titled "Marketing" and shows a small post preview as a soft warm
  gradient, and a button reading "Approve"`; replace `two more glass
  cards, one titled "Insurance Brokers" with the line "Renewal due",
  joined` with `two more glass cards, one titled "Insurance Brokers",
  joined`. This also takes two of the five phrases out (see P7).

### Notes

- P7 (note) Fewer words are safer. Gemini garbled "In rpelnel", "Nams" on
  owner-r1, which is a warning for any line beyond a title. Word count
  now: D2 four phrases, D3 "Coming soon" six times plus two titles, D4
  four, D5 three. Order of risk: "Insurance Brokers" (two words, 17
  letters), "Coming soon" repeated, "Renewal due", "Post approved".
  Suggested cuts, all keep the idea: D2 drop the two lines "Post
  approved" and "Renewal due" and keep the tick and the calendar mark
  (the marks carry the meaning; the two titles stay). D3 put "Coming
  soon" on two plates only and leave the rest of the plates blank (if
  the six-plates look matters to the owner, keep it and accept the
  risk). D4 per P6. D5 keep as it is: "Approved" is the safest word.
  Each cut means the plan lists fewer words under "Words on screen".
- P8 (note) The pre-submit check says "The prompt holds no words, logo,
  price". Section D asks for card words on purpose (LEDGER 4kn). Say so
  in the plan row: "Exception to before-submit: card words listed here,
  read by the quality check; headline and buttons stay live HTML." Also
  record an idempotency key per call and the dated host estimate (the
  0.07 USD is a lead figure; the plan check wants the host's dated
  worst case per call).
- P9 (note) Wording of the exclusion line. "No people, flags or claim
  words anywhere." names the flag the model has just seen in owner-1 and
  "claim words" is not something a picture model can test. Positive
  rewording for all four: "Only the quoted words appear; no faces and no
  flags." (One short exclusion line is allowed for Nano Banana 3.) With
  P5 in place "claim words" is covered because only listed words exist.
- P10 (note) Distinct in picture. D2 (curved metal band, three-quarter
  view) and D4 (one close glass card, soft cards behind) differ in form,
  scale and material. D3 and D5 do not yet: both are rows of glass
  blocks that glow yellow from within, in the lower right, under one
  light thread, with cards that carry titles. At thumbnail size they can
  read as one idea, and D5 states no camera. Fix D5: add after the first
  sentence "seen from a low eye-level camera, side-on, the arc receding
  into the distance." D3 already says "high three-quarter angle": add
  "almost plan view" is not needed; keep. Also make D5's slabs thin and
  tall (as written) against D3's low squat modules, and keep D3's
  dark matte tops against D5's graded glow. The CD then checks the four
  thumbnails side by side before ranking.
- P11 (note) Settings. Complete as pairs: ratio 16:9, image_size 2K,
  thinking_level medium, mime_type image/png, background auto, no task.
  Write the first as `aspect_ratio 16:9` if that is the adapter's field
  name (the maker page names `aspect_ratio` under response_format). Add
  the pair "references: both untagged, no base_image, no mask" so the
  hard-mask rule is not read in by mistake, and "attempts 1" per
  concept. State the attach order: image 1 owner-1 (or its crop), image
  2 owner-3 (or its crop); the prompts' "Images 1 and 2" must match it.
  Medium thinking is right: these are not dense layouts. Optional, if
  money allows later: D3 to D5 need only one reference each (D3 and D5
  owner-1 would pull towards a lattice; owner-3 towards a ribbon). With
  the P1 sentence and crops one call each is accepted.
- P12 (note) Claims. Nothing in the quoted words asserts a result:
  "Post approved", "Renewal due" and "Approve" show a workflow, not an
  outcome. Two things to watch. (a) D5 "Done by morning" and its
  kill test "it is done when I arrive" read as a speed promise, and the
  idea says approvals are waiting while the last card says "Approved".
  The agency's own rule is a first preview at least five days before the
  due date, so no overnight claim may reach the headline. Fix: change the
  D5 kill test to "a visitor says: it moves while I am away and I approve
  it", and the last card to read "Approve" (same word as D4, shows the
  step waiting); the plan's accept row 4 list changes with it. (b) The
  "Coming soon" plates promise future sectors; the owner chose them in R1
  (section A), so this stays a note: do not add dates or a count.

## Accept rows: measurable?

Rows 3, 4, 5 and 6 can be passed or failed by looking; 1, 2 and 7 are
judgments. Replacement and added rows (full text):

1. "A reviewer who has not seen the plan says, within five seconds, what
   the picture shows: software work moving, approved." (name who: the
   Creative Director plus one other reader, both must say it).
2. "Marketing is named in D2, D3, D4 and D5; Insurance Brokers is named
   in D2, D3 and D5, and in D4 only as a soft card; D3 shows the
   unlit modules plainly, D4 shows the Approve button plainly."
3. "With the 45 per cent by 30 per cent overlay on, the quiet area holds
   no object, no light dot and no edge; its brightness stays within
   +-10 per cent of the ground ink bar the soft falloff." [judgment: the
   Web Developer confirms the contrast the headline needs.]
4. "Every word on the picture is in the quoted list, spelled exactly; no
   other letters anywhere, on cards, floor or edges."
5. "Green-hued pixels (hue 90 to 170 degrees) are under 1 per cent of the
   frame; yellow is the only strong colour."
6. As written (no person, flag or "AI").
7. "The Creative Director ranks it above or level with at least two of
   the owner's four, and says 'premium' in writing."
8. "(added) D3, D4 and D5 show no lattice cube, no looping ribbon, no
   payroll word and no page layout from owners 1 and 3."
9. "(added) Output is 16:9 and 2720 by 1530 pixels."
10. "(added) The four pictures differ in silhouette at thumbnail size: no
    two read as the same object (CD check, before ranking)."

## Verdict: changes-asked

Six blocking points (P1 to P6). The wording fixes are exact and short;
after them and a recheck no further paid-call blocker is known. Cost
stays at about 0.28 USD for four calls, under the 5 USD cap.

## Round 2: approved (6 blocking closed, 6 notes, 5 new notes)

Read: section D of site-v3/PICTURES.md as now written, and the two crops
style-lattice.jpg and style-ribbon.jpg, which I viewed.

### Blocking points

- P1 closed. Each prompt now says the only colours are ink, warm yellow and
  off-white and that nothing else is taken from images 1 and 2. Positive
  wording; the exclusion is stated.
- P2 closed by the crops (see "Crops" below). The prompts need no page
  sentence now.
- P3 closed. All four give the same lower-right block (45 to 98 per cent
  wide, 32 to 95 per cent high) and say the ground and floor continue
  across the rest; "right 60 per cent" is gone.
- P4 closed. No count above three is left in any prompt (D3 one long
  plate, D5 three panels). Rows hold no count test, which is right.
- P5 closed. The grey-bar sentence is in all four.
- P6 closed. D4 front card "Marketing", second card "Insurance Brokers"
  in clear focus; "New post" and "Renewal due" are gone.

### Notes

- P7 closed (words cut: D2 two titles only; D3 one shared plate; D4 three
  phrases; D5 four words and "08:00"). "Insurance Brokers" in clear focus
  in D4 and D5 is the one long word left: the quality check reads it.
- P8 closed in part: the waiver is written. Still open as a note for the
  submitter: an idempotency key per call, and the estimate dated (it
  cites "earlier calls", no date).
- P9, P10, P11, P12 closed. D5 is now low side-on, three panels, against
  D3's high grid and D4's close card: distinct. "Approve" shows in D4 and
  D5; the shapes differ, so that is fine.
- P13 (note, new). The prompts still open with "Wide hero picture". The
  pack says the prompt never states the ratio, not even "vertical"
  (picture-prompt-anatomy, rule 5). "Wide" is the same kind of word.
  Cut it at submit: "Hero picture." (D4: "Hero picture, a product macro
  shot with a shallow depth of field.") No new round needed.
- P14 (note, new). Row 3 asks the quiet box to vary under 3 per cent, but
  the prompt asks for a "soft falloff of light" there. A soft falloff can
  exceed 3 per cent and fail a good picture. Fix: "varies under 6 per
  cent of full brightness, no edge or object" [judgment, the Web
  Developer confirms contrast].
- P15 (note, new). Row 5: name the range (hue 90 to 170 degrees) in the
  row, and measure on the PNG. The references are green, so a leak is the
  likeliest fault; keep 0.1 per cent.
- P16 (note, new). D3's central-idea text still says "six are on their
  way". The picture no longer shows a count; take "six" out of the idea
  text and the kill test so no count of future sectors is promised.
- P17 (note, new). D5's "08:00" with "Approve" is a morning marker, not a
  delivery promise, but it reads as one. The CD keeps any overnight or
  by-eight wording out of the live headline.

### Crops

Safe to send. Both show only the object: no menu bar, logo, headline,
button, flag or payroll word; every card is blurred to a grey block.
Remaining leak risks, all small: (a) both are strongly green, which the
colour sentence and row 5 cover; (b) a faint dark grid shows in both
backgrounds, so the model may draw a grid floor (harmless on the right,
row 3 checks the quiet side); (c) style-lattice.jpg keeps one tiny word
near the bottom card, about 6 pixels high, unreadable; if you want it
absolutely clean, blur it too, not required; (d) the lattice is a very
strong shape: D3 is the concept most at risk of a cube, and row 8 is the
check.

## Verdict: approved
