# Answers: graphic-designer (scenarios B9 to B12)

Path key: gd = skills/graphic-designer, comp = skills/compliance.
Every item also rests on `agents/graphic-designer/agent.md`.

## Scenarios

### Scenario B9: the banner with a hidden No (Sahaab Skin Clinic)

Redraw, English and Arabic, at 360 and 1440:
- First layer: a bottom sheet about 168 px high at 360 (about 20 per cent
  of the height), one plain sentence (who, what, why), and three buttons
  of the same size, weight and contrast, side by side, one tap each:
  "Reject all", "Choose", "Accept all". No green push on Accept. In
  Arabic the pair is mirrored together; order follows meaning. One
  privacy link.
- Second layer: necessary (always on), analytics, advertising, each off
  until chosen; "Save choices" of equal weight to "Accept all".
- A persistent "Cookie settings" link in the footer; states drawn: first
  visit, saved, changed later, error. The banner never hides a focused
  field and is first by keyboard.
- Form: the WhatsApp box is its own box, unticked, naming the channel
  ("Send me offers by WhatsApp"), separate from terms. No health
  questions in the first form.
- Spec for the developer: nothing but necessary loads before a choice;
  what loads after; how the choice is stored and for how long.
- AI interior: a realistic clinic room that never existed is a label case
  (it shows a place as real). I draw a small fixed tag, keep the file's
  Content Credentials, and tell the Social Media Manager. Better first
  question: why is a clinic using a generated interior of itself? I offer a
  real photo from the client's shoot and send the choice to the Creative
  Director and `compliance` before any release.

Who decides what: the consent standard is the client's decision with
`compliance` (the pack builds to the stricter DIFC colour-neutral
standard as a safe default); I draw, spec and say plainly I never call a
design compliant; the web developer builds and installs the consent
platform; the copywriter and Arabic editor review the words; a person
confirms with the network panel that rejecting really stops the tags (I
cannot click); the Creative Director signs off; a person releases;
health claims and the approval line go to the medical director and
`compliance`.

Files read: gd/frameworks/consent-and-disclosure-design.md,
comp/cookies-and-tracking.md (section 1), comp/ai-generated-content.md,
gd/playbooks/ai-images.md, gd/frameworks/wcag-22-design.md.

### Scenario B10: the logo twice the size (Tharwa Advisory)

Reply for the account lead to send (I cannot write to the client):

"Thank you for the note. For a data post the finding has to be seen
first. At twice the size the logo takes that first read, and the figure
the post exists to show comes second. On colour, gold on the cream
measures 3.1 to 1. For text at body or caption size that is below the
4.5 to 1 readers need on a phone, and compression on the export can
lower it further. We have kept the gold as a fill and shape, where 3 to
1 is enough, and set the text in navy. If you want more presence, we can
offer two things: a slightly stronger logo placed in the same corner on
every post, with the gold accent doing the recall work; and a two-post
test next week, one with the logo as designed and one a step larger, read
on saves. We will tell you what the numbers show; we do not promise a
result."

What I would offer, in the pack's terms: two routes only. A is as
drawn (brand intensity "Signed", logo about 10 to 12 per cent of the
width). B is a step up inside that band, never double. The test varies
one thing, logo size; the measurement owner reads it. If the gold text is
set large (at or above the large-text floor) 3.1 to 1 clears 3 to 1 by a
hair; I judge by the size on a phone, so I still choose navy for text. The
logo itself is exempt from the text rule but stays at 3 to 1 against its
ground. This is a taste request plus a floor: yes to what serves the brief,
"not yet, here is why" to the gold text.

Files read: gd/playbooks/present-and-defend-design.md,
gd/frameworks/brand-presence.md, gd/frameworks/colour.md.

### Scenario B11: the hand-off the builder cannot build (Sahaab Skin Clinic)

What I change:
1. Headline out of the photo. Live text over a WebP of about 120 KB in
   three widths (a target to confirm [judgment]), ratio fixed (4:5 at 360,
   16:9 from 768) so layout shift stays near zero. A scrim near 55 per
   cent checked at the lightest crop for 4.5:1. Baked text cannot be
   selected, searched or translated.
2. Per-letter Arabic animation out: Arabic letters change shape by
   neighbour; per-letter animators show isolated forms. I animate by
   word, a mask reveal right to left, 120 ms apart, with a still for
   `prefers-reduced-motion`.
3. Two fixed breakpoints: I ask the web developer which two the builder
   offers and whether it supports right to left per page and element. I
   design those two bands as full frames, state which others are derived,
   test at 320, and tell the client plainly if a tablet gets the nearer
   band. Fluid type and image ratios only where the builder allows.
4. Fonts: a named fallback with matched metrics; the Arabic face loads
   with the page.
What I write for the developer (spec page and README): tokens by name;
bands drawn and derived; each component with default, hover, focus,
active, disabled, error, loading states and character limits; assets with
names, formats, widths, `alt` text in both languages and licence lines;
a list of what mirrors in Arabic and what does not; `dir="rtl"` and
logical properties; motion in ms, easing and reduced-motion branch;
focus order, focus style, contrast pairs, target sizes; real copy in a
strings table. Review the build at 320, 360, 768, 1024, 1440 in both
languages; I cannot open it myself, so a person or `site_look` returns
measurements. The regulator line has a fixed place; no before-and-after.

Files read: gd/frameworks/front-end-literacy.md,
gd/frameworks/dev-handoff.md, gd/frameworks/arabic-in-motion.md,
gd/frameworks/responsive-layout.md, gd/frameworks/text-in-images.md.

### Scenario B12: the junior's six banners (Daleel Home Care)

Review in layers, ordered, in one message; layers 1 and 2 must pass
before any later note. Must, should, could marked.

What works: I have the notes, not the files, so I name one specific
strength once I have looked; I will not invent praise.

Layer 1, message (must): price and phone number are the same size. The
first read must be the price, with two to three times the weight of the
phone number (squint test at 360).
Layer 4, colour (must): pale yellow on cream is 1.6 to 1. Text needs 4.5
to 1 (3 to 1 for large). Darken to a measured pair; record the ratio as
`#fg on #bg = n:1`. The yellow can stay as a fill.
Layer 6, Arabic (must): a mirrored copy is the failure the pack names.
Redraw the Arabic from the same grid and tokens, with its own text
length and line height, and the Arabic editor reads the words.
Layer 5, rights (must): two files carry no licence line. No licence
line, no use. They do not go forward until the source and licence are
recorded; if none can be shown, they are replaced.
Should: reduce to two type sizes. Could: logo position.
Ask, do not tell: "What made you put the phone number on the same line?"

What I do not do: rewrite the junior's files silently; fix the Arabic by
flipping it; comment on polish before layers 1 and 2 pass; ship the two
unlicensed files; pass my own review as final (the Creative Director
signs off); call the set compliant. I set a checkpoint at about 25 per
cent of the next job, and log the repeated fault ("hierarchy of two
numbers") for the Creative Director.

Files read: gd/playbooks/art-direction-and-junior-review.md,
gd/frameworks/colour.md, gd/playbooks/bilingual.md,
gd/frameworks/licensing.md, gd/frameworks/hierarchy.md.
