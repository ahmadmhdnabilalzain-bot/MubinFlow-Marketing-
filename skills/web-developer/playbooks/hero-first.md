# Playbook: the hero first, reviewed cold

**Trigger**: a direction and a material sheet exist and no page has
been built; or a built page tests as forgettable and is being
rescued.
**Inputs**: the chosen idea in one sentence, the
[material sheet](../frameworks/style-materials.md), the real headline
in both languages, the one action, and whatever real proof the client
supplied. For a paid landing page, the `landing-page-spec`.
**Output**: a rendered hero in both languages with a cold review on
file; recorded in the build file (for a landing page, in
[`landing-page-build`](../templates/landing-page-build.md)).

The practice of building the hero alone and reviewing it cold before
the rest exists is read from an open design skill. [S239]

## Why the hero is built alone

The first screen holds every decision the rest of the page inherits:
the idea, the type, the colour roles, the image family, the action.
If it is wrong, each later section multiplies the error; if it is
right, the later sections are mostly arrangement. Reviewing one
screen takes minutes and changing it costs an hour. Reviewing a
finished page invites patching, because nobody wants to throw away
ten sections. [judgment]

## Premium brand heroes

A brand or sales site builds the hero with depth (live 3D over a
designed poster, film, or 3D made in advance), with the headline as text
that paints first
([premium brand sites](../frameworks/premium-brand-sites.md)). Build
two or three candidate heroes, review them cold, keep the best. The
poster, the scene and the Arabic hero are each reviewed. Restraint
heroes are for content-heavy, form-heavy or very-low-budget work.

## Steps

1. **Build one screen and nothing else.** The headline, the object
   or image, the action, the proof if the idea wants it there, and
   the header. Real words, real pictures or a marked stand-in; no
   navigation destinations yet. Done when it renders on staging at
   390 and 1440 px in both languages.
2. **Hold it against the studied openings.** The top pieces fit in a
   sentence and the screen performs it: an ingot and "scroll to
   forge" (`ironflow.md`), a headline across the courts
   (`breakpoint-club.md`), one name and one object as a poster
   (`the-great-harvest.md`), a live room you can see into
   (`cat-labs.md`), a question box in place of a brochure
   (`slx-management.md`). The weak opening in almost every study is
   the same: a gradient, a tilted screenshot, a vague headline and
   three icon cards (`factura.md` and `rasa-mantle.md`, weak
   versions). If yours is nearer the second list, stop here.
3. **Turn everything off.** Load it with motion reduced, with the
   scene blocked, and on a slow connection. Done when the still
   poster, the headline and the action alone still say the idea.
4. **Request a cold review, then stop.** You cannot start a fresh
   agent. The flow assigns a reviewer seat (4qp); hand over the pictures
   (phone and desktop, both languages) with the five questions; do
   not start a second section until the answers come back. The
   reviewer has no brief, no notes and no material sheet, is given
   only the rendered pictures, and answers five questions:
   - What is this business and who is it for?
   - What is the one idea of this page, in a sentence?
   - What would you tap, and where is it?
   - Which three sites does this look like?
   - What is the weakest thing on the screen?
   The maker never answers for the reviewer and never explains.
5. **Read the answers against the sheet.** Pass when the reviewer
   states the business and the idea in words close to yours, finds
   the action at once, and names no template or category look-alike.
   A reviewer who answers "a modern, clean website for a company" has
   seen the default.
6. **Change or switch.** One failed answer: change the hero,
   hand over the new pictures for a new reviewer seat. A
   second failure on the idea question: switch to the second route
   from the direction list. Never argue the review down. [judgment]
7. **Record it.** The pictures, the five answers and what changed go
   in the build file. Done when the record exists; only then does
   the second section get built.

## Decisions in the hero, each with the studied answer

- **How much is in it.** One object, one line, one action is a full
  hero. Add proof on the first screen when trust is the obstacle:
  four captioned figures (`xql-group.md`), a priced first step
  (`kohen-avocats.md`), four fears answered in chips under the button
  (`hodl-swiss.md`).
- **Who it is for.** Say it in the first line when the wrong visitor
  should leave (`ironflow.md`, `breakpoint-club.md`).
- **Frame or full bleed.** A frame concentrates the eye and gives
  depth before motion (`factura.md`, `nether.md`, `descycle.md`).
  Full bleed needs film or a picture strong enough to earn it
  (`sail-racing.md`).
- **Counters and gradient type.** No animated counter on the first
  screen unless it counts a real, supplied figure; no gradient-filled
  headline (S2). [judgment]
- **Architectural or illustrated hero.** A rendered city or building
  follows the `blender` pack's `city-*` pages; illustration is
  held to I1 (no hand-drawn placeholder art).
- **Where the action sits.** One place, kept for the whole page
  (`breakpoint-club.md`, `wix-studio-agency.md`); on a phone, in
  reach of the thumb and never over a field or the consent note.
- **The phone is its own composition.** Crop to a telling detail
  instead of scaling the desktop down (`estheet.md`); the headline
  still dominates at 390 px (`the-great-harvest.md`).
- **Arabic is its own composition too.** Mirrored, with its own line
  breaks and its own emphasised word; the object does not flip
  unless it points somewhere.

## Paid landing pages

The `landing-page-spec` fixes the offer, the proof and the action,
and the headline is the copywriter's. The hero is still built first
and reviewed cold; the review adds one question: "what is being
offered and what does it cost me to say yes?" Message match with the
advertisement beats originality here: the idea serves the offer.
See [CRO page design](../frameworks/cro-page-design.md).

## Quality gate

The cold review is on file with all five answers, the still version
says the idea, and the phone and Arabic heroes were composed, not
scaled. The main image proves the headline's claim; if it does not,
change the image or the claim. [judgment]

## Choosing

- **Cold review, requested from the lead**: any new direction or rescue. The
  default; cheap and honest. Not a substitute for a user test with
  real visitors when the page has traffic.
- **Frame hero**: a product or tool that needs depth before motion.
  **Full bleed**: only with film or an image strong enough to earn
  it; otherwise it reads as a stock banner.
- **Proof on the first screen**: when trust is the obstacle (figures,
  a priced first step, answered fears). Not when the offer itself is
  unclear; fix the idea first.
- **Poster hero (still)**: the default for weak phones and reduced
  motion; a live scene hero only if the still already says the idea.
- **Skip the cold review** only for a copy change on a handed-on
  page. Never for a new direction. [judgment]

## Failure modes

- Reviewing your own hero. You know what it means; a visitor does
  not. Detect: the review has no surprises in it.
- Giving the reviewer the brief "for context". The answers then
  repeat the brief.
- A hero that needs the scroll to make sense. Detect: step 3.
- Polishing the hero for a day. It is a test of the direction; rough
  type and a marked stand-in picture are enough to fail fast.

## Effort

One to three hours to a first reviewable hero; a review round is
about fifteen minutes. [judgment]
