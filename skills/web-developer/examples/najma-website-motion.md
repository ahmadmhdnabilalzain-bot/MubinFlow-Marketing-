# Website motion (`website-motion`)

- Client: Najma Dental Clinic (fictional)
- Version: v1, 2027-06-20
- Author: `web-developer`
- Status: signed off
- Built from: `website-visuals` v1 (signed off, 2027-06-16)
- Reviews: `quality-reviewer`: agree, 2027-06-22;
  `cro-specialist`: agree, 2027-06-22
- Sign-off: `creative-director`, 2027-06-23

## Motion concepts
| Id | Layers | Move | Scroll | Enter | Reduced motion |
|----|--------|------|--------|-------|----------------|
| ring-drift | home-hero-ring | slow turn | none | fade in | still |
| cards-rise | home-hero-cards | float up | parallax | slide in | still |
| both-depth | ring and cards | both drift | depth | fade in | still |

## Previews
| Concept | File | Seconds |
|---------|------|---------|
| ring-drift | `previews/ring-drift.mp4` | 6 |
| cards-rise | `previews/cards-rise.mp4` | 8 |
| both-depth | `previews/both-depth.mp4` | 8 |

## Checks
| Concept | By | Verdict | Note | Date |
|---------|----|---------|------|------|
| both-depth | quality-reviewer | agree | Smooth at 60 fps | 2027-06-22 |
| both-depth | cro-specialist | change | Cards hide the button | 2027-06-21 |
| both-depth | cro-specialist | agree | Cards moved clear | 2027-06-22 |
| ring-drift | quality-reviewer | agree | Light but flat | 2027-06-22 |

## Choice
- Winner: both-depth
- Depth: live 3D; the clinic's own whitening kit box (`kit-packshot`) turns
  on the Home page, from the model the clinic supplied. Why: a patient can
  see the real box they would take home, which the drifting layers alone
  cannot show.
- Why: it gives the hero depth on the approved pictures without hiding
  the booking button.
- Approved by: `creative-director`, 2027-06-23

## Apply
- Build round: 2
- Note: the two layers are wired to scroll in round 2; the still frame
  shows under reduced motion.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Measure the weight in round 2 | `performance-lead` | 2027-06-30 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `cro-specialist` | Read the page with the motion | - |
| `seo-specialist` | Read the page with the motion | - |
| `quality-reviewer` | Review build round 2 | - |
| `performance-lead` | Read the weight and speed | 2027-06-30 |
