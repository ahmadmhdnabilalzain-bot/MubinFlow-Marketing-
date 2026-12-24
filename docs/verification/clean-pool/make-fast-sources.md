# Sources and figures: `clean-pool/websites/speed/`

| Point | From |
|---|---|
| The ten sites' figures | `make-fast-measured.txt` |
| Apache, nginx, phone runs | `make-fast-runs.txt` |
| Cache values | `tools/lib/site-headers.mjs` |
| Marks and their limits | `tools/lib/site-vitals.mjs` (BUDGET) |
| Picture, film, script, 3D checks | `tools/lib/site-optimise.mjs` |
| Fonts, favicons, priority picture | site-fonts.mjs, site-images.mjs |

Added to the site check, test first (`tools/site-speed.test.mjs`): Apache
text compression; a self-starting film must be `muted playsinline`; a
typeface must set `font-display`.

No maker's advice is stated as tried. Six case sites: rivian, oryzo,
lightship, seed, kombu, polestar.

After the merge of `claude/w-clean-pool-entry`: `MAP.md` speed row split to
stay within 80; `clean-pool-shape.mjs check` ok. Runs behind each page:
`make-fast-runs.txt` and `make-fast-measured.txt`.
Then long lines were wrapped in `heavy-pages.md`, `hosts.md`, `settings.md`;
no value or script changed. `security/headers.md` (its own branch) read
against the header code: same values; no caching value of ours repeated.
