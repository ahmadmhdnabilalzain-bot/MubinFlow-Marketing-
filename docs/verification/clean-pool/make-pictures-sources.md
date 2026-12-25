# Sources: making pictures with Nano Banana 3

Pages: now `clean-pool/websites/pictures/`.
Written 24 December 2026. No picture was generated and no model that makes
pictures was called.

## Makers' pages opened again, 24 December 2026

| Page | Against the repo's record |
|---|---|
| ai.google.dev/gemini-api/docs/image-generation.md.txt | same hash |
| ai.google.dev/gemini-api/docs/models/gemini-nano-banana-3.md.txt | same |
| cloud.google.com/blog: ultimate Nano Banana 3 prompting guide | new hash |
| fal.ai/models/google/nano-banana-3/llms.txt and /edit/llms.txt | read |
| fal.ai/learn/tools/how-to-use-nano-banana-3 | read |

| aistudio.google.com developer guide and /docs/pricing | same hash |
| aistudio.google.com visual perception page | new hash |
| fal llms.txt: upsample, layer, segment, dense, svg, video | new hash |

The first two addresses answer from `aistudio.google.com`. The blog's hash
is of its whole HTML, which changes with its frame; its advice was read in
full and matches the rows on record. All eight fal pages' input field names
match `fal-types-nb3.ts`, none new and none gone. The visual perception
page still gives the colour-code, mirror and glass prompts on record.

## Repo files read

- `docs/benchmarks/makers/picture-nano-banana-3.md` and `-road.md`
- `org/guide-coverage/nano-banana-3/*.json`
- `skills/generation-specialist/frameworks/` makers-picture-nano-banana,
  picture-prompt-anatomy, arabic-in-images
- `packages/media-gen/src/` fal-picture, fal-sizes, fal-types-nb3,
  prompt-dialect-nano-banana, prompt-grammar-picture, prompt-refs
- `lab/landing-concepts/` QA, SPEND, CONCEPTS (the only reviewed Nano
  Banana 3 runs found that judge the pictures)
- `docs/verification/cap-depth-relight.txt`
- `clean-pool/websites/` how-to-think, rules, blacklist, how-to-build (H10,
  H11, H12)

## Coverage rows, where each went (P = part of make-pictures.md)

| Row | Where |
|---|---|
| scene, purpose, step order; narrative order | P2 |
| positive wording | P2 |
| small follow-up edits; keep clause | P6 |
| 14 references; reference roles | P5 |
| 360 views | P5 |
| fine detail for faces and logos | P6, P10 |
| text first, ar-EG, quoted text, fonts | P7 |
| sizes and ratios | P8 |
| transparency, layers, cutouts, marked copy, alpha | P13 |
| limits, watermark, timeouts | P12, P13 |
| photographer brief; light and skin | P2, P3, P9 |
| targets, sketch marks, masks, mask polarity | P6 |
| branch from a master, lock turns | P6 |
| thinking and upscale | P13, P8 |
| generate, edit, upsample, layer, segment, map, SVG, video fields | P13 |
| safety tolerance | P13 |
| link expiry | P13 |
| no quality tags; change then keep | P2, P6 |
| colour-coded maps, mirrors and glass, box or point | P13 |
| prices | left out; only two measured costs given (P12) |

Left-out rows are listed with reasons at the end of make-pictures-2.md.

Owner points on record (1, 2, 6, 7, 8, 14, 15, 16, 17, 18, 41, 5bd, 5ay,
upscaling, 5be, dress, 4cq) are marked [O] in P2, P5, P7, P8, P9, P10.
"stage 2" and the 1080p/720p film size belong to film and are named as left
out, save views from several angles (P5).

## Where the maker and our rules differ

- The maker's templates write the ratio in the prompt; we set the field.
- The maker offers 4K and 8K; no screen piece uses them.
- The maker renders text; delivered copy and logo letters are code.
- The maker allows drawn marks on an edit source; references carry none.
- The maker allows 14 references; we use 2 to 4.

## Road gaps found (facts of the code, not of the page)

- Mended after the lead's order: thinking was "minimal" on every picture,
  and `background` was dropped. Now high for site and concept pictures,
  medium else; a transparent cut-out is carried and its alpha read
  (`fal-picture-road.test.ts`). Not tried with a paid call.
- The 12,000 tokens held for high thinking is our own measure: the maker
  states the price and no count (`lab/landing-concepts/SPEND.md`, most
  0.1334 USD a 2K picture, about 11,000 tokens over the image).
- `how-to-think.md` names `cheap-look.md`; the file is not on this base.

## The fresh reader

A Sonnet sub-agent with only the guide (then two files, now `pictures/`) and
how-to-think.md. Invented business: a tailoring and alterations shop in
Sharjah. It opened those three files only. Its prompt, as written:

Desktop. Width 2720, height 1530 (16:9, 2K), one picture, png. References:
1 the bench photo, 2 the sleeve, chalk and shears photo.

```
Create a wide opening photograph for the website of a tailoring and
alterations shop, using image 1 for the workbench and image 2 for the
jacket sleeve, chalk and shears.
From image 1 take the bench: its surface, edges, colour and wear. Leave its
background, its lighting and anything with writing on it.
From image 2 take the sleeve, chalk and shears: keep the cloth's colour and
weave, the lining, the cuff buttons and their number, the way the sleeve is
opened, and the shape of the shears and chalk. Leave its background and
lighting.
The half-opened jacket sleeve lies on the bench, its opened part turned
back so the lining, the spare cloth inside and a chalk line are plainly
seen. The chalk rests beside the line, the shears lie closed just beyond,
and a few cut threads lie by the open seam.
A working bench in a small tailor's shop by day, with a plain pale plaster
wall behind it.
The sleeve, chalk and shears sit on the right side of the picture, each
whole with margin around it. The left side is plain wall and bare bench,
empty.
Lit only by soft daylight from a window on the right, raking low across the
cloth so the weave and stitch holes show, with a little light bouncing back
off the bench. Shadows fall to the left.
50 mm lens from a standing tailor's eye height, looking down at the bench,
the opened seam and chalk line sharp and the wall soft.
Loose thread ends, chalk dust, small scratches in the bench, dulled metal
on the shears. No text, logos or watermarks.
```

Phone, after the desktop passes. Width 1530, height 2720 (9:16, 2K).
Reference: the approved desktop picture.

```
Using image 1, recompose this scene upright. Place the opened jacket
sleeve, chalk and shears in the lower two thirds, each whole with margin
around it. Above them is plain pale plaster wall, empty. Keep the light and
its direction, the colour, the camera height, the materials and every
object the same, including the lining, the chalk line, the cuff buttons and
their number, and the threads. Add nothing.
```

It also wrote the five reason lines, held payment until four client answers,
listed checks, and left out hands and a finished result as unproven.

Judged by the writer of the page: worth paying for once the two photos are
seen. Real things, one light, a named calm side, keep clauses, no letters,
nothing invented as proof. Weak: it is close to what any tailor could show;
the owner's sentence and their own photos are what make it theirs.

After its report the page gained: 9:16 against 4:5, phone words, one
reference line not two, unknown light, unnamed hands, drafts and png, and
the lower thinking level. The reader was not run again.

## Moved into pictures/ (5ct, 5cv)

The two files were split by script into `clean-pool/websites/pictures/`,
section by section, with only file pointers reworded. Added after:
`layers.md` and the maker-only realism steps in `people.md`, both untried.
The stacking script in `layers.md` ran on made-up 2-pixel layers: a right
stack 0.00 % differing, a wrong one 50.00 %. No prompt was run, so no page
is filed as tried.
