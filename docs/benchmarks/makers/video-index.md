# Maker facts for the thin video models (KT1)

Dated 2026-12-11. One file per maker, read from the maker's own pages.
Higgsfield's pages are the other side: `../higgsfield/video-*.md`. A
fact nobody states is marked "not found"; resellers are named as such.

Record only. Our films are made with Muse Video 2 or Happy Wan (not Prime),
at 720p or 1080p, never 4K.
The other makers here are records only.

## Files

- `video-google.md`: Veo 3.1 and Gemini Omni Flash.
- `video-alibaba.md`: Wan 3.0, Wan 3.0 Prime, Happy Wan, Happy Wan Prime.
- `video-kling.md`: Kling 4.0 and Kling 4.0 Flash.
- `video-minimax.md`: MiniMax H3 and its seven tiers.
- `video-flux.md`: FLUX 3 Video, FLUX 3.1 Video, FLUX Video Edit.
- `video-grok.md`: Grok Imagine video 1.5, 1.5 Lite and the older model.

## What changed against our earlier notes

1. Veo 3.1 is gone from the Gemini API (shut down 22 October 2026). It
   lives on Google's enterprise platform only.
2. Happy Wan costs 0.05 to 0.28 USD a second at the maker, by tier and
   resolution, not "from 0.050" at every setting.
3. Wan 3.0 has no `enable_thinking` on the maker page.
4. Wan, Happy Wan, MiniMax and Kling take a 21:9 to 9:16 list with
   `adaptive`; none takes 2.39:1. Written ratios in a prompt lose to the
   field in Kling and Omni.
5. Kling 4.0 allows 5 reference videos and 3 voices; our notes had
   neither.
6. MiniMax H3 is open weight and sold in seven tiers by other hosts as
   well; Highspeed is 0.06 a second at 768P, not 0.040.
7. Grok 1.5 takes preset voices and pinned frames; text to video draws
   a first still, then animates it.
8. FLUX 3 Video sizes are hd, fhd, qhd, uhd (multiples of 32), with a
   cheap draft mode that can be re-rendered to the same shot.

## No fault lists

No maker publishes a list of known faults. What each page states as a
rule or behaviour sits under "Known behaviours" or "Rules". Faults seen
in samples stay in `../higgsfield/`; KT5 adds maker samples.

## Arabic

No maker page read states Arabic text or Arabic speech quality. Omni
says only English is fully evaluated; Kling gives non-English prompts
less room (11,000 against 26,000 characters). Treat Arabic as untested
until a proof clip says otherwise.

## Sources and dates read (all 2026-12-11 unless stated)

- Google: `ai.google.dev/gemini-api/docs/video`, `aistudio.google.com/
  docs/omni`, `/docs/pricing`; Google Cloud Veo 3.1 page (updated
  2026-12-09) and the Cloud pricing page.
- Alibaba Cloud Model Studio: Wan3.0 API reference (updated 2026-12-07),
  HappyWan API reference (updated 2026-12-10), model prices page.
- Kling: API docs, Omni video (4.0) and video pricing pages.
- MiniMax: `platform.minimax.io` video guide, create reference, release
  notes, pricing overview; `minimax.io/blog/minimax-h3`; Hugging Face
  card `MiniMaxAI/MiniMax-H3`.
- Black Forest Labs: `docs.bfl.ml` (FLUX 3 overview, video, pricing);
  `bfl.ai/models/flux-3-video`, `bfl.ai/blog/flux-3-video`.
- xAI: `docs.grok.com` developer pages (cached 2026-12-09 and 12-10).
- Resellers (marked as such where used): GenMagic, BudgetPixel, Venice,
  UnificAlly, HiAPI. None used for a price without saying so.

## Not done

- Kling concurrency and error-code pages, Grok per-resolution price
  table and rate limits, FLUX 3.1 reference field list, MiniMax audio
  billing line: not read in this round.
- No call was made to any maker, so no limit is proven by a clip.
