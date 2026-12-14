# Creative web teardown library (unit W3)

Use for any site that must reach the level of the best current work: a
3D launch or story site, a studio showcase, a tech product page, a car
or bike showroom with a configurator, a restaurant with a 3D menu. It
holds the methods drawn from a teardown of 41 current sites, the
playbooks, the library list with licences and the probe that read the
sites. The measured records are in `docs/benchmarks/web-award-sites/`
(start at its `index.md`); the older studies are in
[award techniques](../../frameworks/award-techniques.md) and
[studied sites](../../frameworks/studied-sites.md).

Verified: 2026-12-13. Evidence tag for our own measurements: [S724].

## Methods

- [Idea patterns](idea-patterns-from-the-best.md): read first on any "like the
  best sites" brief, to choose the idea and its cost tier before tools.
- [First frame and gates](first-frame-and-gates.md): read before any
  loader, enter button, consent layer, poster or heavy scene.
- [Weight ledger](weight-ledger-from-teardowns.md): read to budget a rich
  page, read a reference page's bytes or self-host decoders.
- [Recurring stacks](recurring-stacks-by-site-kind.md): read to choose
  tools for a kind of site, or to answer "make it like that site".
- [Showroom and configurator](showroom-and-configurator-choices.md): read
  when a workshop wants colours, parts, wheels and a live price.
- [Food and hospitality 3D](food-and-hospitality-3d.md): read when a menu
  should rotate and reveal each dish, or a venue wants a richer site.
- [Bilingual and crawlable pages](bilingual-and-crawlable-rich-sites.md):
  read when a 3D or motion page must be found, read aloud, bilingual.
- [Probe a site](probe-a-site.md): read to run a fair teardown of a
  named reference site with Playwright.

## Playbooks (brief to launch, with a gate and a worked example)

- [Restaurant 3D menu site](playbook-restaurant-3d-menu-site.md): read
  for a restaurant, café or food brand site.
- [Showroom and configurator site](playbook-showroom-configurator-site.md):
  read for a bike, car or parts workshop.
- [3D launch or story site](playbook-3d-launch-or-story-site.md): read for
  a product launch, brand story or world-style scroll site.
- [Studio showcase site](playbook-studio-showcase-site.md): read for an
  agency, studio or portfolio site.
- [Tech product page](playbook-tech-product-page.md): read for software
  or a developer tool.

## Libraries and the script

- [Open-source libraries for creative web](repos-w3.md): read before
  adding a library: licence, last release, verdict.
- `scripts/detect-stack.mjs` (tested by `detect-stack.test.mjs`): read to
  see which libraries a page loads; imported by the probe.

## Rules that hold across the unit

- Technique only: never copy a site's code, models, pictures or words.
- UAE examples only; Arabic and right-to-left in every pattern.
- Speed rules stand: progressive loading, quick interaction, a fallback
  and reduced motion for every scene.
- No GSAP in our builds (owner rule 4dx); the open map is
  [GSAP to open tools](../../frameworks/gsap-to-open-map.md).
- No claim of compliance, certification or regulator acceptance.
