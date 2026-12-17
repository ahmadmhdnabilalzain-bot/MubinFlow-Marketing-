# Live run, w-floor-a (2026-12-17)

Real tools on the real sites, one run each: `tools/capture.mjs`,
`tools/web.mjs read`, and a throwaway timing script (not committed).
Numbers only; no picture, text or code of any site is kept here.

## Capture outcome

- Full capture (desktop and phone): 18 sites.
- decagon.ai, raycast.com: capture tool timed out twice (120 s);
  first screens taken in our own browser, text by `web.mjs read`.
- harvey.ai: capture refused (page heavier than a look may load),
  also with --phone-only; first screens in our own browser, text
  by the capture text output.

## Measured (desktop 1440 by 900, 3 s after load)

| site | load s | paint s | shift | MB | requests | reduced-motion anims |
|---|---|---|---|---|---|---|
| granola.ai | 1.0 | 1.2 | 0 | 1.91 | 165 | 59 |
| baseten.co | 1.2 | 0.5 | 0.05 | 1.73 | 173 | 0 |
| voiceflow.com | 1.8 | 0.8 | 0 | 0.84 | 100 | 4 |
| harvey.ai | 1.2 | 0.7 | 0 | 2.86 | 302 | 1 |
| glean.com | 3.3 | 1.5 | 0 | 0.28 | 180 | 4 |
| clay.com | 2.9 | 1.0 | 0 | 1.34 | 211 | 0 |
| linear.app | 0.9 | 2.9 | 0 | 0.63 | 250 | 1 |
| decagon.ai | 6.5 | 0.8 | 0 | 0.46 | 162 | 6 |
| sierra.ai | 0.9 | 2.7 | 0.013 | 1.81 | 175 | 1 |
| lindy.ai | 2.9 | 1.7 | 0 | 0.23 | 81 | 1 |
| relevanceai.com | 1.5 | 0.4 | 0 | 0.46 | 109 | 0 |
| dust.tt | 2.7 | 1.4 | 0.051 | 18.13 | 237 | 0 |
| langchain.com | 1.3 | 0.8 | 0.017 | 0.39 | 141 | 0 |
| raycast.com | 3.1 | 1.0 | 0 | 2.75 | 155 | 38 |
| gorgias.com | 4.5 | 1.0 | 0.07 | 0.32 | 250 | 1 |
| attio.com | 1.2 | 2.3 | 0 | 3.21 | 224 | 4 |
| cal.com | 2.4 | 0.5 | 0 | 1.48 | 134 | 0 |
| nothing.tech | 2.1 | 0.8 | 0 | 1.11 | 181 | 0 |
| daylightcomputer.com | 1.3 | 1.9 | 0.008 | 4.12 | 249 | 1 |
| shift5.io | 1.2 | 2.7 | 0.001 | 6.52 | 18 | 3 |
| seasats.com | 1.3 | 2.0 | 0 | 3.06 | 208 | 26 |

Transfer size counts only what the browser reports; cross-origin
items may show as 0, so MB is a floor. Dust moved 18 MB (4 videos).

## Cost

No paid model calls. Capture and a local browser only.

## Second pass (LEDGER 4mi): navigation, colour pairs, interaction, phone

Real browser probes on all 21 sites, same day, numbers and structure only:

- desktop: top-bar items, bar position after scroll, hover and click on
  menu items to open panels, button hover change, first four keyboard
  focus stops, footer link and group counts, labelled fields, skip link;
- phone (390 by 844, touch): burger tap to open the menu, body size,
  action button size, count of targets under 40 px, sideways scroll;
- colour pairs: contrast computed from the page's own computed styles.

Result: phone menus seen on 17 of 21 sites; the rest were blocked by a
consent box or not found (Decagon, Raycast, Nothing; Glean's burger tap
was intercepted) and are marked "not seen" in the files. Desktop panels
opened on 12 sites. No site scrolled sideways on the phone.
Cost: none. Pictures were viewed and deleted.
