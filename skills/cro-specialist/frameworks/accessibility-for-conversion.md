# Accessibility for conversion

Verified: 2026-12-10.

Use when auditing a page, writing a `landing-page-spec` or reviewing a
build. Accessibility is a conversion issue: a visitor who cannot read
the button, reach the field or hear the error does not buy. The target
here is WCAG 2.2 level AA [S95] as a quality bar we work towards.
Never write that a page "is compliant" or "meets the law": only a
named person with a full audit can say what was checked.

## Wording in client material (one rule)

Say "checked against" a standard only for the checks actually done,
and name them: "contrast and tap target measured on the five key
screens; keyboard, zoom, Arabic and screen-reader passes not done".
Before a full audit the line may only be: "We design towards WCAG 2.2
AA; an audit has not been done." Never "WCAG 2.2 AA checked",
"accessible", "compliant" or "meets the law" in a brochure, proposal
or page. Log each check with who did it and the date.

## What a senior does, in order

1. Check the five blockers on the money path first (below), on a phone,
   in both languages. A blocker on the path outranks any copy test.
2. Run the machine checks, then the hands-on checks; machines find
   only part of the problems, and no share is held here: do not quote
   one in client material. [unverified; to check: the vendor and
   public-body studies of what automated tools detect] Never stop at
   a score.
3. Write each finding as: criterion, where, who it stops, fix, owner.
4. Add the fix to the backlog with its ICE score, or ship it straight
   when it is a defect and not a preference
   ([backlog](../playbooks/hypotheses-and-backlog.md)).
5. Refuse: a "fix" that adds an overlay widget and calls the page
   done; an overlay sits on top of the page and leaves the markup as
   it was, so keyboard and screen-reader faults remain. [judgment]

## The five blockers on the money path

1. Text contrast: body text at least 4.5:1 against its background;
   large text (about 24 px, or 19 px bold) and icons that carry
   meaning at least 3:1 [S96]. Test the button label, the price, the
   placeholder, and text over a photograph, at the worst point.
2. Targets: at least 24 by 24 CSS px, or enough spacing around a
   smaller one [S16]; use 44 px or more for the main action [judgment].
3. Keyboard: every control works with Tab, Enter and Space; the focus
   ring is visible and never hidden behind a sticky bar [S95]
   (2.1.1, 2.4.7, 2.4.11).
4. Labels and errors: each field has a visible label; an error names
   the field and the fix in text; colour is never the only signal
   [S97].
5. Reflow: at 320 CSS px wide the page scrolls one way only and loses
   nothing [S95] (1.4.10).

## The check list, by area

Perceivable:
- Alt text: a photo that informs gets a plain description; a
  decoration gets empty alt; a logo link says where it goes. Text in
  an image is also in the page.
- Colour-only meaning: a red border alone for an error, a green dot
  for "available", a price struck in red: add text or an icon [S97].
- Video and audio: captions in the page's language; autoplay with
  sound off.
- Motion: a looping hero or parallax can be turned off, and the
  site respects the visitor's reduced-motion setting [S99].

Operable:
- Order: reading and Tab order match the visual order; in Arabic the
  order runs right to left and the first Tab stop is on the right.
- Skip link and one `h1`; headings in order.
- Target size and spacing (above); no action that needs a drag only
  [S95] (2.5.7).
- Time limits and carousels have a pause control.

Understandable:
- `lang` is set on the page and on a language-switch link [S53].
- Help or contact sits in the same place on every page of a flow
  [S95] (3.2.6).
- Information already given is not asked again in the same flow, for
  example a delivery address copied to billing [S109].
- A login or code step does not rely only on remembering or typing a
  code by hand; allow paste and autofill, or offer another route
  [S110]. This affects one-time passcodes sent by SMS.

Robust:
- Status messages ("added to basket", "form sent", a field error) are
  announced without moving focus [S98].
- Buttons are `button`, links are `a`; custom widgets have names and
  states.

## Method: three passes

Pass 1, machines (minutes). PageSpeed Insights and Lighthouse report
an accessibility score; browser extensions such as axe and WAVE list
failures. This agent gets the same by asking the client's developer
or the web-developer to run them and paste the output; `site_look` can
read headings, form labels, links, fonts and colours on one page
([tools](../tools.md)). A score of 100 does not mean accessible.

Pass 2, hands (30 minutes). The accessibility walk on a throttled
phone run and a laptop: Tab
through the whole money path with no mouse; zoom to 200 per cent and
to 320 px width; switch on the screen's high-contrast or large-text
setting; complete the form with a wrong value and read the error.

Pass 3, assistive technology. The accessibility walk completes the
booking or checkout by keyboard alone, reading the accessibility tree
at each step (role, name, state). The agent writes the task and start
page and reads the walk's record. It is not a screen reader run:
state "tree read, no screen reader run" in the audit; do not infer
more.

## Arabic and right-to-left

- Mirror the layout and set `dir="rtl"` on the page [S51]; keep
  numbers, phone numbers and Latin names inside isolated runs [S52].
- Check focus order after mirroring, icon direction (a back arrow
  points right) and that a progress bar fills from the right.
- Test contrast on the Arabic font actually used; thin Arabic weights
  fail at small sizes.
- A screen reader needs the right voice for each language; the
  accessibility walk reads the tree; this is not a screen reader run.

## UAE note

No UAE accessibility law is stated in this pack; the compliance pack
holds none [judgment]. Treat WCAG 2.2 AA as the working bar, and send
any "are we legally required" question through the account manager to
the client's counsel. Government and bank clients may be bound by
their own rules: ask at intake.

## Two criteria that hit the money path, re-read 2026-12-14

- Target size, minimum (WCAG 2.2, 2.5.8, level AA): pointer targets are at
  least 24 by 24 CSS pixels unless a 24 px circle centred on each
  undersized target touches no other target (spacing), or the target is
  an equivalent control, inline in text, set by the browser, or essential
  [S15715]. 24 px is the floor; the 44 px used here for the main action
  is the agency's own bar [judgment].
- Accessible authentication (3.3.8, AA): no step of sign-in may rely on a
  cognitive function test (remembering a password, solving a puzzle)
  unless an alternative exists, or a mechanism assists, or the test is
  recognising objects or the user's own content [S15716]. Allow paste and
  password managers; do not block autofill on login or one-time code
  fields.

## Choosing

- Money-path audit with little time: the five blockers above, then target
  size and contrast on the primary button, then keyboard through the form.
- Client asks for "full compliance": decline the claim (see the wording
  rule above); offer the audit and a fix list instead.
- Form with sign-in or SMS code: authentication check first; a blocked
  paste is a conversion bug and an access bug.
- Arabic site: add the right-to-left checks in [Arabic and
  RTL](arabic-rtl-evidence.md); do not audit only the English page.

## More traps

- Passing a contrast checker on the default state and failing it on hover,
  disabled or error states.
- Icon-only buttons with no accessible name.
- Treating an overlay widget as the fix; it does not repair the page
  underneath.

## Common failures and how to catch them

- Contrast checked on the mock-up, not on the live page over the hero
  photo. Catch: test the live page at the worst pixel.
- A sticky bar or chat widget covering the focused field. Catch: Tab
  through on a phone at 320 px.
- Placeholder used as the label; disappears on typing. Catch: type in
  each field.
- Error text in red only. Catch: view in greyscale.
- Cookie banner trapping focus or covering the first screen. Catch:
  keyboard and 320 px pass.

## Worked example (fictional)

Sahaab Skin Clinic's booking page, phone, English and Arabic. Pass 1
(Lighthouse via the web-developer): 82. Pass 2, the accessibility walk: the grey
"Book now" label on a pale rose button measures 2.9:1; the focus ring
is hidden under the sticky bar; the phone error says only "invalid"
in red. Findings, ranked: button contrast (blocker, 10 minutes,
web-developer); focus under the bar (blocker); error text naming the
format "050 123 4567 or +971 50 123 4567" with an icon. The Arabic
page reads the price "AED 650" in reversed order: bidi defect, fix
without testing. The accessibility walk runs on the fixed page; the audit
says "tree read, no screen reader run". No lift is promised.
