# Websites: what the cases share

Numbers from the 54 cases in `cases/`, by `tools/clean-pool-finder.mjs`.
"timed" was measured on our recordings; "study" was timed earlier and not
again: the two are never mixed. A * is under a third of the cases: a
range to know, not a standard. Seconds, lowest, middle, highest.

<!-- computed: node tools/clean-pool-finder.mjs write -->
| What, figure | Cases | Low | Middle | High |
|---|---|---|---|---|
| Loader, timed* | 12 | 1.8 igloo-inc | 3.8 | 31 kpr |
| Loader, study* | 6 | 2 cartier-watches-and-wonders | 6.1 | 15 hanwha-ocean |
| Page change, timed* | 11 | 0.75 kombu | 1.6 | 4.5 zentry |
| Page change, study* | 4 | 0.45 on-energy | 1.85 | 4.5 autopilot |
| Scene change, timed | 40 | 0.5 google-cloud-healthcare | 1.9 | 5.5 igloo-inc |
| Scene change, study* | 4 | 0.2 lightship | 0.6 | 2 terminal-industries |
| Hover, timed* | 4 | 0.1 bennos-light | 0.28 | 0.75 pebble |
| Hover, study* | 13 | 0.07 lightship | 0.35 | 1.5 landonorris |
| Text in, timed | 31 | 0.3 google-cloud-healthcare | 0.85 | 5 igloo-inc |
| Text in, study* | 8 | 0.15 zettajoule | 0.65 | 2.8 forge-automotive |
| Menu, timed* | 11 | 0.3 hubtown | 0.7 | 1.8 pendereckis-garden |
| Menu, study* | 12 | 0.2 rivian | 0.4 | 1.1 montfort |

- 56 cases. Product or subject on the first screen: 34.
- Ground: dark 15, light 18, both 23.
- Live 3D 29, prepared film 30, photographs 26 (a case may hold several).
- Phone: one column 28, scene recomposed 23, not seen 5.
- One idea to a screen, said outright: 14 (the rest do not say).
- Desktop load, MB, 47 cases: 0.7 (forge-automotive), 7.4, 59
  (cartier-watches-and-wonders).
- First picture, seconds, 25 cases: 0.17 (autopilot), 0.6, 8.8 (hanwha-ocean).
- Largest capitals named, height at 1920 wide, px, 25 cases: 45
  (cartier-watches-and-wonders), 100, 210 (bennos-light).
- Largest type size named, at 1920 wide, px, 16 cases: 35
  (sea-shepherd-no-fishing-net), 60.5, 260 (casa-momo).
- Body or small text named, at 1920 wide, px, 30 cases: 12 (general-fusion), 18,
  36 (casa-momo).
- In no case's sections 4 to 8: testimonial, logo wall, price tier, sparkle,
  purple gradient, stock photo, pop-up, drop shadow.
<!-- end computed -->

## What this means
- A scene change takes about 2 s and text comes in under 1 s. Those two,
  with the product early (33 of 54), are what the cases truly share.
- Loaders, page changes, hover and menus are timed in too few cases to set
  a number: take the case nearest your job.
- One idea to a screen is said outright by under a third: a good habit,
  not a standard.
- On the phone, columns stack, or the scene is recomposed upright with the
  same story; the menu and the order or enquiry button stay.
- Weights run from under 1 MB to over 50 MB: a case's weight is no licence.
  Speed is what the visitor feels.

## What makes these look made by a master
1. One idea runs from first screen to last: igloo-inc (1-4), kombu (1-4),
   springs (1-2).
2. Changes hide inside the world, not a fade: igloo-inc (11-16), montfort
   (13-18), everswap (24-29).
3. One object carries the page: oryzo (19-24), m2-clinic (11-16),
   lightship (17-22).
4. The pointer or finger gets an answer: dior-dioriviera (23-28), pebble
   (19-24), sea-shepherd-no-fishing-net (18-23).
5. Colour is rationed, then released: chartogne-taillet (19-24),
   santioni-spirits (19-24), cartier-le-choeur-des-pierres (25-30).
6. Very large type, very little of it: bennos-light (13-18), good-meat (1),
   zentry (1).
7. The proof is the real thing, filmed or modelled: on-energy (19-24),
   general-fusion (19-24), forge-automotive (2-3).
8. One mark is loader, page change and hover: bbf (13-20), hubtown (13-18),
   everswap (12-17).
9. A control shows its result at once: rivian (11-16), polestar (17-22),
   kpr (25-30).
10. The end asks for one thing, in plain words: casa-momo (9-12),
    forge-automotive (12), lightship (9-10).
