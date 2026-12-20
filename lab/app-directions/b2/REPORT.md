# Review items: claim, command, output, shot

Run from the repo root. Shots are `shots/<screen>-<phone|desktop>-<en|ar>.jpg`.

1. Content approval shows the finished post, not a drawing.
   Picture: Nano Banana 3 on fal, `art/post-1.jpg`, made by
   `NODE_USE_ENV_PROXY=1 node --import tsx lab/app-directions/b2/art.mjs <name>`
   (usage gateway, job INT-b2-art, `jobs/internal/INT-b2-art/usage.jsonl`).
   The caption sits beside it in the panel. Shots: `approval-*`.
   The pictures now go through `makeImage` of
   `tools/lib/preview-image.mjs` (`art.mjs`; `make-art.mjs` is removed).
2. Preview headline clear of the art: a soft radial scrim sits under the
   text (`.shot::after`), light for the pale pictures, dark for the rest.
   Shots: `concepts-*`, `concepts-pick-*`.
3. No "we host it": the picker is Cloudflare, Vercel, cPanel server and
   Another host, each with a guide line. Shots: `delivery-*`.
4. Card soup cut back: Jump to is one panel with hairline rows; fields are
   underlined, not boxed; file chip, quick replies, secondary buttons and
   download buttons are plain text with 0.5px hairlines. One primary pill
   per panel remains. Shots: `home-*`, `chat-*`, `payment-*`, `support-*`,
   `delivery-*`, `approval-*`.
5. Nothing clipped under the tab bar: scroll padding is the bar height
   plus the safe area, and a radial fade sits over the bottom edge.
   Shots: `delivery-phone-*`, `progress-phone-*`.
6. Contrast: text steps raised to 95, 72 and 58 per cent.
   `node lab/app-directions/b2/contrast.mjs` writes `contrast.txt`: all
   nine pairs pass 4.5:1 (lowest 5.75).
7. Arrows mirrored in Arabic: `node lab/app-directions/b2/rtl-check.mjs`
   writes `rtl-check.txt`: every visible arrow and chevron on all nine
   routes has the mirror transform.
8. One display moment, one colour: `.display` spans no longer change
   colour; the same check reports zero two-tone headlines. Hierarchy is by
   size and weight.

Also: no English sentence on any Arabic page (`rtl-check.txt`); the only
Latin there is brand and product names (MubinFlow, Stripe, Cloudflare,
Vercel, cPanel, Pages, public_html) inside Arabic sentences, a file name,
and the "English" switch.

Not done
- Owner check: `node tools/check-ui-bans.mjs lab/app-directions` ran on
  keen 08d1f51bd: zero breaches (`ui-bans-check.txt`).
- 60 fps on a real phone (4sj): not measured. The only trace is software
  GL with a 4x CPU throttle: mean 20.5 ms (49 fps), see `perf/summary.md`.
- Picture judge ("would a viewer guess it was generated?"): not run.
- Concept 2 (grove) is the softest picture.
- Arabic copy has not been read by a native reader.
- Skeletons are static.

## Home: the three shortfalls closed

1. Rings in the home capture. Cause was layout, not headless WebGL: a
   `tools/capture.mjs` capture with `--gpu` and one without it are the
   same picture, rings and glow both drawn. The rings sat behind the
   panel. On a phone the ring is now wider and lower, so its lower arc
   shows under the panel.
2. The header (wordmark, language switch, avatar) now sits inside the glass
   panel on Home, with a 0.5px hairline under it, as in the owner's image.
   On other screens it stays at the top of the page.
3. Warm plinth and rim light: the backdrop shader now draws an amber rim
   light behind and below the panel (it follows the panel as it scrolls)
   and a light pool on the plinth under it.

Checks: `node tools/check-ui-bans.mjs lab/app-directions` 0 breaches;
whole repo 0 new; `rtl-check.mjs` passed; `contrast.mjs` passed.

## Next unit

- Pictures: `art.mjs` calls `makeImage` (the flow's picture path).
  Concept 2 was remade (sharper date clusters), USD 0.08 of the 0.2 cap,
  job INT-b2-art-concept-2.
- Skeletons shimmer (a light sweep, mirrored in Arabic). It stops under
  the system reduced-motion setting and `?motion=reduced`.
