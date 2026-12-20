# Self-critique: where B falls short, and what was done

Reference products: Linear, Stripe Dashboard, the ChatGPT app.
Third-party screenshots are not filed here: those apps are logged in and
this repository is public. The comparison below is written against their
public behaviour and documentation.

## Home (against Linear and Stripe Dashboard)

| Gap | Fix |
| --- | --- |
| Body grey (#85878E) failed AA | Ink-3 is now #686A71 (4.9:1). Dark theme added. Done |
| Arrows were text glyphs, not one icon set | One 24-grid, 1.5-stroke set; arrows now use it. Done |
| Controls under 44 px | Buttons, chips, segments and links have 44 px minimum. Done |
| Entrance motion 900 ms, decorative drift on sign-in | Durations 150 to 250 ms, drift removed. Done |
| Hero headline pushed the live progress below the fold | Headline reduced, progress and team line now in the first screen. Done |
| Type scale has more than six sizes (about eleven fluid sizes) | Open. Needs one pass over every clamp |
| 8 pt grid not audited with an overlay; some 6, 10, 14, 18 px values | Open |
| Elevation scale defined (e1 to e3) but only applied on new screens | Open for older screens |
| Home has no empty or loading state of its own | States are shown on `states.html`; home skeletons still to wire |

## Chat (against ChatGPT app and Linear)

| Gap | Fix |
| --- | --- |
| No loading, empty, error or offline state | `?state=loading`, `empty`, `error`, `offline` built; banner follows browser online events. Done |
| Sticky composer covered the quick replies | Composer is in flow on desktop, sticky on phone. Done |
| Class clash made the client avatar a black blob | Renamed; checked in EN and AR. Done |
| Name line used a Latin comma in Arabic | Arabic comma used. Done |
| No streaming reply, no attachments, no keyboard send hints | Open |
| Replies do not persist | Prototype limit |

## Whole journey

| Requirement | Status |
| --- | --- |
| Screens: sign-in, home, chat, concepts and pick, payment, progress, approval, delivery, support | Built, EN and AR, phone and desktop |
| Payment shows no amount | By rule (LEDGER 4qq); a skeleton stands where the price from the price list will be. Paid state comes only from Stripe confirmation (4qx) |
| One Latin and one Arabic family, no system Arabic | Done: Instrument Serif and Amiri for display, Inter and IBM Plex Sans Arabic for UI |
| Neutral base, one accent, colour carries meaning | Done; red only for errors, green only for success |
| AA in light and dark | Body text checked by hand; no automated contrast run yet |
| Phone first, 44 px targets, no sideways scroll | Done, except the concept gallery, which scrolls sideways by design |
| RTL true mirror | Icons, progress, gallery order, arrows, counters flipped. Concept art mirrors |
| Motion 150 to 250 ms, ease-out, reduced motion | Done. The live pulse and loading shimmer loop because they mean "live" and "loading" |
| Spring curves | Not used; one ease-out curve everywhere |
| Icons: no emoji | Done |

## Still to do before this is ship-grade

1. Collapse type to six sizes and run a grid overlay.
2. Run an automated contrast and keyboard-order check on every page.
3. Wire skeletons into every page behind the real API.
4. Replace the concept stand-ins with real iframe previews.
5. Have a native reader review the Arabic copy.
