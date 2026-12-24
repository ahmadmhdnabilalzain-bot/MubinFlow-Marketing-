# Consent, privacy and disclosure in design

Verified: 2026-12-10

## When to use

Use when you draw a cookie banner, a consent line on a form, a privacy
link, a "sponsored" or "ad" label, an AI-generated label, a licence or
approval line, a price or terms footnote, or a content warning. The
rules belong to the `compliance` pack: which standard applies is in its
`cookies-and-tracking.md`, `data-protection.md`,
`content-types-and-disclosure.md`, `ai-generated-content.md` and the
sector files. This file is how to draw them so they are seen, understood
and honest. It never states that a design is compliant; the client's
counsel decides (the client's own approval).

## The design principles

1. Same weight for yes and no. Accept and reject are the same size,
   style and contrast, side by side, one tap each. The compliance pack
   records the DIFC rule that choice buttons are colour-neutral and
   push neither option (`cookies-and-tracking.md`, section 1). Where the
   client is onshore the same drawing is the safe default
   [judgment].
2. Nothing pre-ticked. A consent box starts empty; silence or scrolling
   is not agreement (`cookies-and-tracking.md`).
3. Plain words. The notice says who, what, why, in a sentence a visitor
   reads in 5 seconds, in the visitor's language, with a link to
   the full notice and a way to withdraw.
4. Granular on one layer. First layer: accept all, reject all, choose.
   Second layer: categories (necessary, analytics, advertising), each
   off until chosen, necessary labelled as always on.
5. Reachable later: a persistent "Cookie settings" link in the footer
   and a privacy link on every form.
6. Do not cover the page or the focus: a bottom sheet of about 20 per
   cent of the screen height at 360 px leaves the page usable; the
   banner never hides a focused field (`wcag-22-design.md`, 2.4.11)
   and is reachable by keyboard first on the page.
7. No dark patterns: no hidden reject behind "More options"; no timer;
   no guilt copy ("No, I do not care"); no animation that draws only to
   accept [judgment].
8. The disclosure is in the work, not after it: a label that is
   visible for the whole piece, not in a caption fold.

## Sizes and placement of labels [judgment unless tagged]

- Paid partnership or "ad" label: use the platform's own tool where it
  exists (Instagram, TikTok, YouTube); add an on-image label only when
  the platform tool is not available. Where drawn: at least 24 px at
  1080 wide, 4.5:1 against its background, in the first 3 seconds of a
  video and held; in both languages when the post carries both.
- AI-generated or altered media: label per `ai-generated-content.md`
  in the compliance pack; draw it as a small fixed tag; do not strip
  Content Credentials (`licensing.md`).
- Footnotes: not under 24 px at 1080 wide in a static; for a price or
  claim, the condition sits within one line of the claim, not in a
  distant footer.
- Licence, permit and approval numbers: a fixed place in the layout
  (see `sector-government.md`, and the
  healthcare and financial rules in the compliance pack). The agent
  leaves the number blank if it is not given and says so; never
  invents one.
- Before-and-after images and outcome claims in a regulated sector:
  design nothing until the compliance pack's sector file has cleared
  the use (`healthcare-advertising.md`).

## Banner method

1. Take the standard from the tracking plan (the client's decision with
   `compliance`). Done when the standard is written.
2. Draw the first layer at 360 and at 1440, English and Arabic.
   Arabic reads right to left; the buttons keep their order by
   meaning, not by position (the accept and reject pair is mirrored
   together).
3. Draw the second layer with category toggles, state of each, a
   "Save choices" button of equal weight to "Accept all".
4. Draw states: first visit, choices saved, changed later, error.
5. Write the spec: what loads before choice (nothing but necessary),
   what loads after, how the choice is stored and for how long, where
   the settings link sits. Done when the developer can build without
   guessing; the build is the web-developer's.
6. Contrast, targets and focus per `wcag-22-design.md`.
7. Check the result with `site_look` on the live page; the agent cannot
   click, so an automated check confirms that rejecting really stops the tags.

## Form consent

- A separate, unticked box for marketing messages, with the channel
  named ("WhatsApp and email"); not folded into "I agree to terms".
- The privacy link opens in a new layer without losing form entries.
- Healthcare or finance forms: do not ask for health or financial
  detail in free text; keep the first form to name, phone and the
  service; sensitive detail is taken by a person later.
- Show what happens next: "A coordinator will call you within one working
  day" only if the client commits to it.

## Tools and how the agent gets the same result

- Consent management platforms (CMPs: Cookiebot, OneTrust and others):
  the app gives the agent none; the web-developer pack installs one. The
  agent supplies the visual specification and the Arabic copy; the
  copywriter and the Arabic editor review the words.
- Figma or Canva for the drawing: the agent writes the table; the
  client or its developer builds from it.

## Worked example (Sahaab Skin Clinic)

First layer at 360: a bottom sheet of 168 px, the line "We use cookies
to measure the site and show our ads. Choose what you allow." in English
and Arabic, three buttons of equal size and weight ("Reject all", "Choose",
"Accept all"), one privacy link. The booking form carries a separate
unticked box "Send me offers by WhatsApp" and no health questions. The
before-and-after gallery is not drawn until Dr Reem and `compliance`
clear it. The label "Ad" sits top left, 28 px, 7:1.

## Failure modes

- A big green "Accept" and a grey text link "Manage".
- A banner that fires tags before the click.
- Consent text only in English on an Arabic page.
- A disclosure in a caption's "more" fold.
- An approval number invented to fill a box.

## If results are bad, check first

Does rejecting actually stop the tags? Run `packages/task-visitor` with
the network log on. A design that looks right and loads trackers anyway
is the worst case.

## Choosing

- A cookie banner: accept and reject equal in size, style and
  contrast. Not a bright accept and a faint reject.
- An ad or sponsored label: the platform's own where one exists.
  Not a self-made small tag.
- An AI label: where the compliance file requires it; place it
  where it is read. Not hidden in a caption tail.
- A legal line on a layout: 24 px or more at 1080 canvas, stable
  contrast. Not inside overlay zones.
- Near alternative: a short line plus a link; it costs detail but
  keeps the layout clean.

## Traps

- Consent wording drawn by the designer; it comes from the client's
  counsel and `compliance`.
- Pre-ticked boxes in a mock-up that ships.
- A label sized to be unreadable on a phone.
