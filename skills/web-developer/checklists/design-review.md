# Design review checklist

Run on a design, a prototype or a staging build before it goes to
development or to the client. Each item passes or fails on evidence;
write the evidence beside it. Use for your own work and for work from a
junior, the `graphic-designer` or a client's designer.

Verified: 2026-12-10

## Goal and structure
- [ ] One goal and one primary action per template, same label
      everywhere. Evidence: the squint test screenshot.
- [ ] Sitemap and flows exist; each page has one job; each flow has an
      error state and an exit. See
      [UX architecture](../playbooks/ux-architecture.md).
- [ ] Offer, proof and action are in the first two screens.

## Brand and system
- [ ] Colours, type and logo match the signed guidelines; no raw
      values outside the token table.
- [ ] Every component in the system, with states default, hover,
      focus, active, disabled, error, loading.
- [ ] Icons from one set, one stroke weight, with accessible names.

## Responsive and Arabic
- [ ] Mobile layout designed first; checked at 320, 390, 768, 1280.
- [ ] Arabic mirrored layout drawn with real Arabic copy; only
      directional icons mirror; line height set for Arabic.
- [ ] No horizontal scroll at 320 px; text works at 200%.

## Accessibility
- [ ] Contrast ratios listed: text 4.5:1, large text and UI 3:1.
- [ ] Focus visible and never covered by sticky items.
- [ ] Targets at least 24 px, main action 44 px on phones.
- [ ] Heading order, landmarks, link text, alt text drafted.
- [ ] Motion has a job, a reduced-motion fallback, nothing flashes.

## Performance and search at design time
- [ ] Hero image planned at a stated size and format; every image has
      a reserved ratio; at most two font families, 2 to 3 weights per
      script. See [performance budget](../frameworks/performance-budget.md).
- [ ] No auto-playing background video on a paid page.
- [ ] One `<h1>`; heading outline reads as the argument; titles and
      meta text drafted; URLs and labels agreed with the seo-specialist.
- [ ] Text is live text, not in images; content is in the same page
      for mobile and desktop.

## Privacy and trust
- [ ] Banner has equal accept and reject; each form field earns its
      place; marketing consent separate and unticked.
- [ ] Prices show the final amount; no false urgency; claims approved.

## Words
- [ ] Final or realistic copy in both languages; microcopy table
      complete; error texts say the fix.

## Handoff
- [ ] Spec per template with states, limits, breakpoints, assets and
      acceptance list. See [handoff](../playbooks/design-to-dev-handoff.md).
- [ ] Tracking events and consent category per tag listed.

## Feedback to the author
- [ ] Each finding states where, what, why and the fix.
- [ ] No more than two review rounds; praise what works and say why.
- [ ] Decisions logged with the date.
