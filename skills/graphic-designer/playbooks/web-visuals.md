# Playbook: landing page and web visuals

Verified: 2026-12-14 (LCP 2.5 s read on web.dev [S19701]; figures
in the [vendor reads](../library/d78/vendor-reads.md)).

## Trigger

The Web Developer or Conversion Specialist needs a hero, section visuals or
components for a page.

## Inputs

`creative-brief`, `brand-guidelines`, `landing-page-spec` and `cro-audit`
(goal, structure, findings), `copy-deliverable` in the chosen languages,
`lifecycle-map` when the visuals are for email or message flows the
client runs,
`review-decision`. Page goal and the one action come from the spec.

## Steps

1. Write the page's single goal and the above-the-fold promise.
   Done when the first screen answers: what is it, for whom, what next.
2. Plan sections: hero, proof, offer detail, how it works, objections,
   call to action, footer. Fewer is better for paid traffic.
3. Design mobile first at 360 px and 390 px wide; then 768 and 1440.
   Most UAE traffic is mobile [judgment]; confirm from client
   analytics.
4. Hero: headline, one supporting line, one button, one image. The
   hero image carries the message; keep file weight in budget
   (page weight budgets live in the `web-developer` pack: hero 100 KB on
   a landing page; Largest Contentful
   Paint good at 2.5 s or less [S19701]).
5. Components: buttons, forms, cards, badges, testimonials, accordion,
   sticky mobile call button. Each with states and Arabic variant.
6. Forms: show the fewest fields; labels above fields; error text in
   words and icon; large touch targets (accessibility framework).
7. Right-to-left: design the Arabic page as its own layout; the
   mirrored structure plus Arabic type settings; images with direction
   (people looking, arrows) are re-chosen not flipped.
8. Imagery: real people and places; AI imagery only per the AI
   playbook; avoid carousels in the hero (they hide the message).
9. Spec hand-off per the developer hand-off framework. Include
   image sizes, density variants, `alt` text, motion and states.
10. Review the build at 360, 768 and 1440 in each chosen language. Done when
    deviations are listed.

## Decision points

- Video hero: only if it loads fast and has a poster image; set it to
  not autoplay with sound.
- Long page vs short: high-ticket and regulated services need more
  proof; impulse offers need less.
- Sticky call and WhatsApp buttons: for services booked by phone or
  message (clinics, home services), place within thumb reach at the
  bottom right in English, bottom left in Arabic only if the
  platform's pattern says so; test both [judgment].

## Quality gate

Contrast table, alt text, token use, image weights, chosen languages,
no raster text in the hero, spec sheet attached.

## Output

`design-deliverable` with page comps, components, assets and spec.

## Failure modes

- Hero with a stock image that shows nothing about the offer.
- Heavy hero slowing the page: CRO results drop; check LCP first.
- Desktop design shrunk to mobile.
- A page that passes at 1440 but not reflowed at 320 px wide (WCAG
  1.4.10 [S19706]).

## Effort

Landing page, two languages: two to four days.

## Choosing

- A hero: an image with a stable ground for live text. Not text
  baked into the image.
- A section visual: weigh it for UAE mobile networks and add a
  poster for video.
- A visual that needs to change per page: a template with limits.
- A visual with a claim: from the copy and `compliance`.
- Near alternative: a plain colour field and strong type; it costs
  imagery but loads fast.

## Traps

- A hero file too heavy for a mobile network.
- A face cropped by the layout on narrow screens.
