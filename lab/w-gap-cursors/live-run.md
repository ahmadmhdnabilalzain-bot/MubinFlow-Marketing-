# Live run: cursor-library

Run 2026-12-18 by `pnpm --filter
@payroll/marketing-cursor-library live`: each cursor mounted with the
real runtime on a 582x770 stage in headless Chromium and driven by a
real mouse along one route (the same route the beat check uses); then
its HTML export placed on a page of its own and driven the same way.
"Changed" means the stage picture differs after the mouse moved.
Pictures: `live/<id>.jpg`.

| cursor | kind | mode | frames | native | changed | export | KB |
|---|---|---|---|---|---|---|---|
| aero-arrow | pointer | live | 85 | none | yes | yes | 12.6 |
| custom-pointer | pointer | live | 85 | none | yes | yes | 12.6 |
| y2k-arrow | pointer | live | 85 | none | yes | yes | 12.6 |
| y2k-heart-arrow | pointer | live | 85 | none | yes | yes | 12.6 |
| bit-arrow | pointer | live | 85 | none | yes | yes | 12.6 |
| bit-pencil | pointer | live | 85 | none | yes | yes | 12.6 |
| bit-heart | pointer | live | 85 | none | yes | yes | 13.2 |
| y2k-star | pointer | live | 85 | none | yes | yes | 13.2 |
| y2k-bunny | pointer | live | 85 | none | yes | yes | 13.2 |
| y2k-cherry | pointer | live | 85 | none | yes | yes | 13.2 |
| kitty | pointer | live | 85 | none | yes | yes | 13.2 |
| peepers | pointer | live | 85 | none | yes | yes | 13.2 |
| ghost | trail | live | 85 | none | yes | yes | 14.4 |
| silky | trail | live | 85 | - | yes | yes | 14.4 |
| swirl | trail | live | 85 | - | yes | yes | 14.4 |
| stardust | trail | live | 85 | - | yes | yes | 13.2 |
| pixel-trail | trail | live | 85 | - | yes | yes | 13.2 |
| dot-trail | trail | live | 85 | none | yes | yes | 13.2 |
| text-flag | text | live | 85 | - | yes | yes | 15.2 |
| click-burst | trail | live | 85 | - | yes | yes | 15.0 |
| shockwave | trail | live | 83 | - | yes | yes | 15.0 |
| flashlight | lens | live | 85 | none | yes | yes | 15.0 |
| particle-web | field | live | 85 | - | yes | yes | 15.0 |
| rope | physics | live | 85 | - | yes | yes | 17.5 |
| spring-chain | physics | live | 85 | - | yes | yes | 17.5 |
| squish | physics | live | 85 | none | yes | yes | 17.4 |
| cloth | physics | live | 90 | - | yes | yes | 17.4 |
| fluid-smoke | physics | live | 86 | - | yes | yes | 18.3 |
| ink-fluid | physics | live | 90 | - | yes | yes | 18.2 |
| ascii-field | field | live | 86 | - | yes | yes | 18.2 |
| magnet-lines | field | live | 86 | - | yes | yes | 18.2 |
| dot-grid-warp | lens | live | 89 | - | yes | yes | 18.2 |
| crosshair | field | live | 87 | none | yes | yes | 15.1 |
| dot-ring | field | live | 86 | none | yes | yes | 15.1 |
| figma | pointer | live | 89 | none | yes | yes | 15.2 |
| magnetic | field | live | 87 | - | yes | yes | 14.9 |
| liquid-glass | lens | live | 88 | - | yes | yes | 14.9 |
| liquid-glass-trail | lens | live | 87 | - | yes | yes | 14.9 |
| variable-type | text | live | 87 | - | yes | yes | 14.9 |
| butterfly | pointer | live | 86 | - | yes | yes | 10.7 |
| eyes | pointer | live | 86 | - | yes | yes | 10.7 |

All 41 cursors ran live and changed the stage.
