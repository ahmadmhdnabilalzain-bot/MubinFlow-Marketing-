# Review checklist

Run when reviewing another builder's work, an inherited site, or your
own build after a night away. Each item passes or fails on evidence.

## First ten minutes
- [ ] Run the throttled phone profile (390 by 844, touch); it loads and the
      main action is visible without scrolling.
- [ ] View source: one container ID per tag manager, one pixel ID per
      platform, no staging URLs, no `noindex` on pages meant to rank.
- [ ] Submit the form with a test lead and see it arrive.
- [ ] Switch to Arabic and back.

## Red flags in markup and code
- [ ] No `div` buttons, no links without `href`, no text inside images.
- [ ] No inline secrets; no keys in front-end code.
- [ ] No third-party script without an owner in the register.
- [ ] No `!important` stacks or fixed pixel widths on containers.
- [ ] No redirect chains in the map; each old URL hops once.

## Tracking review
- [ ] Event names equal the `measurement-plan`.
- [ ] Parameters stay within analytics limits (40-character names, 25
      parameters, 100-character values).
- [ ] Enhanced conversion data hashed once, normalised first.
- [ ] Server and browser events share one ID per action.
- [ ] Campaign parameters survive from landing to submission.

## Operations review
- [ ] Backups run and a restore was tested this quarter.
- [ ] Updates current; unused plugins removed; admin users named.
- [ ] Certificate and domain expiry alerts exist.
- [ ] Monitoring alerts reach the client's named contact.
- [ ] Hand-over notes exist and are dated.

## Verdict
- [ ] Defects ranked blocker, major, minor, each with evidence.
- [ ] Anything beyond the auto-fix limits is a proposal, not a change.

## Choosing

- **Review checklist, or the pre-handoff checklist**: this one for
  someone else's work or a build after a night away; pre-handoff for a
  build you are about to send on.
- **First ten minutes, then depth**: stop at the first ten minutes when
  the main action fails on a phone; the rest waits for the fix.
- **Red flags versus taste**: a flag is checkable in markup or code; a
  note that is only taste is labelled as opinion.
- **Does not fit**: a design file with no rendered page; use the
  [design review](design-review.md).
