# Pre-handoff checklist

Run before sending a build to the operations-manager. Every item
passes or fails on evidence; link the evidence in the `qa-report`.

## Inputs and scope
- [ ] Spec, copy and design versions are named in the build file.
- [ ] Every gap found was answered by its owner; none filled by you.
- [ ] Claims, prices and regulated wording equal the approved text.

## Build
- [ ] One `h1`; headings in order; landmarks present.
- [ ] `lang` and `dir` set on each language version.
- [ ] No horizontal scroll or clipped text at the eight widths, both
      languages; pictures linked
      ([eight widths](../playbooks/eight-widths.md)).
- [ ] The hero's cold review is on file
      ([hero first](../playbooks/hero-first.md)); each bend has its
      reason ([never ship, may bend](../frameworks/never-ship-may-bend.md)).
- [ ] Logical CSS properties used; no hard-coded left or right in
      rules that should mirror.
- [ ] Images have dimensions, alt text (or empty for decoration) and
      responsive sources; the LCP image is not lazy loaded.
- [ ] Fonts are WOFF2, subset, with `font-display` set.

## Performance
- [ ] Budget written in the build file; every line within budget or
      accepted in writing.
- [ ] Lab LCP 2.5 s or less, INP 200 ms or less (or blocking time
      within norm), CLS 0.1 or less, on throttled mobile.

## Accessibility
- [ ] Automated scan clean for the six common failure types.
- [ ] Whole page usable by keyboard; focus visible and not hidden.
- [ ] Contrast 4.5:1 text, 3:1 large text and controls.
- [ ] Targets at least 24 by 24 CSS px; form labels visible.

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

## Security
- [ ] HTTPS only, no mixed content; headers as agreed.
- [ ] No secrets in source; script register updated.

## Launch gate (nothing goes live until every line passes)
- [ ] Staging was approved in writing by the client's owner, with a
      link, phone and desktop screenshots in both languages.
- [ ] Speed on a throttled mobile profile is inside the budgets
      (hero under 1 MB, page under 3 MB, 3D loaded after the poster).
- [ ] Every link, form, redirect and image works; forms reach the
      inbox or CRM; test payments pass in test mode, one per method.
- [ ] Mail test shows SPF, DKIM and DMARC pass; the DNS export from
      before the change is saved and every non-web record is intact.
- [ ] SSL valid, HTTP redirects to HTTPS, no mixed content.
- [ ] Arabic and right-to-left pass on a phone; each Arabic line in a
      scene passed `packages/arabic-check` and the three-reader panel
      (`packages/reader-panel`): checked by automated readers.
- [ ] Fallbacks shown: no WebGL, slow phone, reduced motion.
- [ ] No registrar ownership, contact, transfer or authorisation-code
      setting was touched; each DNS change had the owner's approval.

## Right first time (before any paid media request)
- [ ] The spec is complete and confirmed: brief, colours, words,
      sizes, rights, and the ambition per page.
- [ ] Free checks passed: prompt lint, model check on any 3D file,
      a local still checked against the client's reference.
- [ ] The best route was chosen and written, with a second route for
      failure ([no dead ends](../playbooks/no-dead-ends.md)).
- [ ] No paid call is a cheap draft; a second paid attempt names its
      cause and fix, and the cause is logged as a lesson.
- [ ] Any paid output not used is recorded as waste with its cause.
- [ ] The quality reviewer scored the work against the brief; weak
      work was fixed before it reached the client.

## Release
- [ ] Restore point taken; rollback steps and time written.
- [ ] Release slot proposed to the person who releases; smoke test steps listed.
- [ ] Hand-over notes followed once from the top and attached.
- [ ] `qa-report` complete with evidence for each line.
