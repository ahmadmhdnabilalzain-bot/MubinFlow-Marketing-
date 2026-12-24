# Pre-handoff checklist

Run before sending a build to the operations-manager. Every item
passes or fails on evidence; link the evidence in the `qa-report`.

## Inputs and scope
- [ ] Spec, copy and design versions are named in the build file.
- [ ] Every gap found was answered by its owner; none filled by you.
- [ ] Claims, prices and regulated wording equal the approved text.
- [ ] Goal, audience, main action and pages in scope are written; each
      assumption is marked as an assumption, each fact as a fact.
- [ ] Strategy, creative, experience, motion, engineering and
      operations each show evidence; one failing dimension holds the
      hand-off. [judgment]

## Build
- [ ] One `h1`; headings in order; landmarks present.
- [ ] `lang` and `dir` set on each language version.
- [ ] No horizontal scroll or clipped text at every width of the list (320, 390,
  768, 1024, 1440, 1920 px and a phone held sideways), each order language
  (5bf); pictures linked ([every width of the
  list](../playbooks/eight-widths.md)).
- [ ] The hero's cold review is on file
      ([hero first](../playbooks/hero-first.md)); each bend has its
      reason ([never ship, may bend](../frameworks/never-ship-may-bend.md)).
- [ ] Logical CSS properties used; no hard-coded left or right in
      rules that should mirror.
- [ ] Images have dimensions, alt text (or empty for decoration) and
      responsive sources; the LCP image is not lazy loaded.
- [ ] Fonts are WOFF2, subset, with `font-display` set.
- [ ] No console error and no failed request on first load and after
      each interaction; counts in the `qa-report`.

## Performance
- [ ] Budget written in the build file; every line within budget or
      accepted in writing.
- [ ] Lab LCP 2.5 s or less, INP 200 ms or less (or blocking time
      within norm), CLS 0.1 or less, on throttled mobile.
- [ ] Long tasks read longest first; none over 50 ms on the main
      path, or each logged ([order of the run](
      ../playbooks/pre-launch-qa.md)).

## Accessibility
- [ ] Automated scan clean for the six common failure types.
- [ ] Whole page usable by keyboard; focus visible and not hidden.
- [ ] Contrast 4.5:1 text, 3:1 large text and controls.
- [ ] On a phone everything tapped is at least 44 by 44 CSS px, main
      action 48; 8 px apart; labels shown.
- [ ] Every item that moves by itself over five seconds beside other
      content has a keyboard-reachable pause, stop or hide control
      (WCAG 2.2.2; [pre-launch QA](../playbooks/pre-launch-qa.md) step 7).

## Form and leads
- [ ] Test lead reached the CRM with owner, source and all hidden
      fields; notification arrived under one minute.
- [ ] Phone numbers stored in one format from three typed forms.
- [ ] Spam test rejected; Arabic names accepted.
- [ ] A forced CRM failure kept the submission.

## Tracking and consent
- [ ] Each plan event fires once per action (preview and debug view).
- [ ] With consent denied, no ad or analytics event fires.
- [ ] Reloading the thank-you page does not fire the conversion again.
- [ ] Platform helper tools show each event; dedup IDs match.
- [ ] Container version named; no second container or duplicate pixel.

## Search basics
- [ ] Title, description, canonical, robots as specified.
- [ ] hreflang pairs reciprocal; sitemap and redirects tested.
- [ ] Open Graph image and text set; schema valid where used. [S45800]

## Security
- [ ] HTTPS only, no mixed content; headers as agreed.
- [ ] No secrets in source; script register updated.

## Checks with no person

The agency has no people in the loop (LEDGER 4cx, 4er): no check
waits for a native speaker, a tester or anyone outside the agency. Each
line below has an automated owner, or is UNVERIFIED with its residual
risk written in the `qa-report`. Never name a person as an owner.
- [ ] **Arabic proof**: shaping and bidi test; OCR round trip on the
      rendered page at the sizes used; attested-usage sheet; two model
      readers where the `gulf-reader` pack is held
      (`packages/arabic-check`, `packages/reader-panel`). No
      native-reader approval is claimed.
- [ ] **Screen reader and device checks**: the named automated tools
      (axe, WAVE, Lighthouse, the accessibility-tree walk, a device
      profile in Chromium). Where a tool is not available, write
      UNVERIFIED and list the residual risk (for example "reading order
      under a real screen reader not observed").
- [ ] **QA report owners**: every Arabic and accessibility line shows a
      tool or UNVERIFIED with residual risk; none shows a client's
      tester, a native reader or another outside person.
- [ ] Residual risk is written down in the report, never sent to a
      person to close.

## Launch gate (nothing goes live until every line passes)
- [ ] Staging was approved in writing by the client's owner, with a
      link, phone and desktop screenshots in each order language.
- [ ] Speed on a throttled mobile profile is inside the budgets. First
      view only: poster and first words at once, smooth scroll and 3D, text
      readable while the rest loads; every file optimised (an aim: hero 1 MB,
      first load 3 MB, never a fail on size alone); the rich scene
      or film loads after under its own written budget. Plain booking,
      enquiry and buying pages keep the landing and store budgets.
- [ ] Every link, form, redirect and image works; forms reach the
      inbox or CRM; test payments pass in test mode, one per method.
- [ ] Mail test shows SPF, DKIM and DMARC pass; the DNS export from
      before the client's change is saved and every non-web record is
      intact.
- [ ] SSL valid, HTTP redirects to HTTPS, no mixed content.
- [ ] Arabic and right-to-left pass on a phone; each Arabic line in a
      scene passed `packages/arabic-check` and the Arabic gate (4me)
      (`packages/reader-panel`): checked by automated readers.
- [ ] Fallbacks shown: no WebGL, slow phone, reduced motion.
- [ ] No registrar ownership, contact, transfer or authorisation-code
      setting was touched; the client made each DNS change from the
      values we gave, and we checked the result (we never edit DNS).

## Right first time (before any paid media request)
- [ ] The spec is complete and confirmed: brief, colours, words,
      sizes, rights, and the ambition per page.
- [ ] Free checks passed: prompt lint, model check on any 3D file,
      a local still checked against the client's reference.
- [ ] The best route was chosen and written, with a second route for
      failure ([no dead ends](../playbooks/no-dead-ends.md)).
- [ ] No paid call is a cheap draft (the one costed movement test of
      5at, never delivered, is the exception); a second paid attempt
      names its cause and fix, and the cause is logged as a lesson.
- [ ] Any paid output not used is recorded as waste with its cause.
- [ ] The quality reviewer scored the work against the brief; weak
      work was fixed before it reached the client.

## Final creative review
Before release, against [design review](design-review.md): designed
for this business, no template residue, first impression holds,
rhythm varies, copy is specific, phone equals desktop, the whole site
is polished and not only the home page. Without a premium loop, the
quality reviewer names every defect, highest impact first; fix them,
re-run the checks, compare with the earlier stills, add one lesson
line to the build notes. [judgment]

## Release
- [ ] Restore point taken; rollback steps and time written.
- [ ] Release slot proposed to the client, who releases; smoke test
      steps listed.
- [ ] Hand-over notes followed once from the top and attached.
- [ ] `qa-report` complete with evidence for each line.

## Choosing

- **This checklist, or the review checklist**: this one for your own
  build before it goes to the operations-manager; the
  [review checklist](review.md) for another builder's work or an
  inherited site.
- **Full run, or the short run**: the full list for a new build or a
  template change; for a copy or image edit, the build and performance blocks
  and also the Arabic, claims, launch gate and creative review lines.
- **Evidence, never recall**: an item with no evidence in the
  `qa-report` fails.
- **Does not fit**: a design not yet built; use the
  [design review](design-review.md).
- **Trap**: ticking "tracking works" from a preview click; test with a
  real submission.
