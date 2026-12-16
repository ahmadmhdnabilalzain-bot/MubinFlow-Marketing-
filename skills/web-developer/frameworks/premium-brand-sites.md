# Premium brand sites: pick the level yourself

Use at the start of any brand, agency or sales site, before the
route is chosen. It answers "how high on the scene ladder" so the
owner is never asked (`LEDGER.md` 4ik) and the answer is never
a downgrade (`LEDGER.md` 4in).

Verified: 2026-12-14

## The rule

- **A brand or agency site that must sell a premium service starts at
  the top of the scene ladder.** That is three parts, all built:
  1. a real WebGL scene (three.js, or React Three Fiber on a React
     app), one object or world with a job;
  2. scroll-driven choreography: camera, type and sections moved by
     scroll, with smooth scroll on the 3D page (Lenis);
  3. a designed static fallback: a poster made for the hero, not a
     grey box.
- **Never downgrade on taste.** A client who asks for 3D, "premium"
  or "advanced" gets it. The agent does not reply with "restrained
  is better", does not ask the owner which level, and does not
  weigh the request: it is the brief (`LEDGER.md` 4in).
- **Signals that mean premium by default**: the site is the product
  being sold (agency, studio, software, property, clinic brand, hotel,
  luxury); the brief says premium, expensive, award, 3D, advanced,
  "wow"; the buyer compares on feel; the price point is high.
- **Restraint is for** content-heavy sites (documentation, news,
  catalogues), form-heavy flows (booking, checkout, portals), and
  very-low-budget builds where the budget cannot pay for the scene.
  Then the ladder starts low (CSS, Motion, loop). Write which of
  the three reasons applies; "I prefer it" is not one.

## Motion tools

Scroll choreography is GSAP ScrollTrigger or an open equal. The
default is the open stack (Motion, Lenis, Theatre.js, CSS
scroll-driven animation; [open motion stack](open-motion-stack.md),
[GSAP map](gsap-to-open-map.md)). GSAP only where the client holds
the licence. Either way one animation library per page.

## Performance is a gate, not an excuse

Performance decides how the premium level is built, never whether.
Raise it as a failed gate with a measured fix, not as a reason to
drop the scene.

- Text-first LCP: the headline or poster paints first and is the
  LCP element; phone LCP 2.5 s, CLS 0.1 on the throttled profile.
- The canvas loads lazily: a dynamic import after first paint, when
  the hero is idle or in view; the page shell stays light.
- Reduced motion, Save-Data and a weak GPU (detect-gpu) are served
  the designed poster, with the words and action in HTML.
- A budget for the scene on its own line; first fix is a smaller
  model, fewer effects, `frameloop="demand"`; never delete the scene
  as the first fix. Rules: [scene fallbacks](scene-fallbacks-and-rtl.md),
  [scroll and frames](scroll-and-frame-budgets.md).

## The craft bar: reference sites

All from the studied map ([studied sites](studied-sites.md); files in
[websites index](../../taste/library/websites/index.md)). Take the
judgement and the technique, never a composition or asset.

- `ironflow.md`: a forged 3D object and "scroll to forge" make the
  product the hero. Take: one object, one verb, scroll as the act.
- `one-grain.md`: one particle followed through a 3D scroll story.
  Take: a single subject through time; one camera path.
- `nether.md`: the company as a window seat, scenes that change on
  their own. Take: a world that rewards staying; details as stickers.
- `monet-100.md`: the loader is the story (a count to 100). Take:
  designed waiting; light and reflection carry the mood.
- `the-great-harvest.md`: the poster is the door, one name and one
  object. Take: type and one 3D item as a full first screen.
- `atlas-motion.md`: precision parts against a romantic horizon.
  Take: a hero render with specification beside it.
- `arcord.md`: the logo is the road and a 3D product rides it.
  Take: a brand mark as the path the scene follows.
- `xql-group.md`: marketing measured in money. Take: an agency
  puts proof first on screen, so 3D never hides the figures.

Read the weak-version paragraph of each before building. Pair one
scene-led piece with `xql-group.md` for a marketing agency: spectacle
sells, and proof closes. For Arabic and UAE decisions open the
`gulf-*` pieces ([UAE specifics](../uae.md)).

## Know when (judgement pairs)

- **Animated demo or still screenshot.** A still or poster wins when
  the point is one fact, the clip is long, or reduced motion or
  Save-Data is on ([video-led pages](video-led-pages.md)); a demo
  earns its weight only when the movement is the proof. [judgment]
- **Reusable component or editorial one-off.** Repeated roles (card,
  form, nav, button) reuse the system. One idea-carrying section may
  break it when the idea needs it: tokens kept, the break logged in
  the written record ([never ship](never-ship-may-bend.md)).
- **Familiar or unconventional.** Familiar patterns for task flows
  (checkout, forms, navigation: see [navigation](
  ../../design-foundations/interface/navigation-cards-tables.md));
  unconventional only in the sections that carry the idea. [judgment]

## Choosing

- **Top of the ladder**: brand or sales brief, any budget that pays
  for a lazy scene. Several candidate heroes are built and judged
  cold ([hero first](../playbooks/hero-first.md)); the best wins.
- **Lower rung**: only for content-heavy, form-heavy or very-low-
  budget work, with the reason written in the spec.
- **Checklist**: [premium brand site](../checklists/premium-brand-site.md).
- **Trap**: a still, templated page with a scene "added later". The
  scene is built with the hero, behind the fallback.
