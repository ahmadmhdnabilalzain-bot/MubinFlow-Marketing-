# Video makers: what the maker's own pages say

Verified: 2026-12-11. Source: `docs/benchmarks/makers/video-index.md`
and the five maker files it lists, each read from the maker's own
pages on 2026-12-11. Nothing was generated, so no limit here is proven
by a clip. A fact nobody states is marked "not found".

Use it for: choosing between Higgsfield's route and a direct maker
route, checking a limit before a request, and spotting where
Higgsfield's labels differ from the maker's fields. Avoid it for:
judging how a clip will look (no maker page says) and for prompt craft
(read [film prompt anatomy](film-prompt-anatomy.md)).

## Files

- [Google: Veo 3.1 and Omni](makers-video-google-grok.md): also Grok.
- [Alibaba and FLUX](makers-video-alibaba-flux.md): Wan 3.0, Happy Wan,
  FLUX 3 and 3.1 Video.
- [Kling and MiniMax](makers-video-kling-minimax.md): Kling 4.0 and
  Flash; MiniMax H3 and its seven tiers.

## What changed against older notes

1. Veo 3.1 is gone from the Gemini API (shut down 22 October 2026). It
   lives on Google's enterprise platform only. The Omni route is the
   right Gemini API route. Source: Google, 2026-12-11.
2. Happy Wan costs 0.05 to 0.28 USD a second at the maker, by tier and
   resolution, not "from 0.050" at every setting. Source: Alibaba
   Cloud Model Studio prices page, 2026-12-11.
3. Wan 3.0 shows no `enable_thinking` field on the maker page; treat it
   as a Higgsfield-side option.
4. Wan, Happy Wan, MiniMax and Kling take a 21:9 to 9:16 list with
   `adaptive`. None takes 2.39:1. Written ratios in a prompt lose to
   the field in Kling and Omni.
5. Kling 4.0 allows 5 reference videos and 3 voices.
6. MiniMax H3 is open weight and sold in seven tiers; Highspeed is
   0.06 a second at 768P, not 0.040.
7. Grok 1.5 takes preset voices and pinned frames; text to video draws
   a first still, then animates it.
8. FLUX 3 Video sizes are hd, fhd, qhd, uhd (multiples of 32), with a
   draft mode this pack does not use (4db).

## Choosing

Pick by what the brief fixes, from the facts above (read 2026-12-11):
- A ratio the model must hold in the file (21:9 to 9:16): Wan, Happy
  Wan, MiniMax or Kling, with the ratio in the field. Does not fit a
  2.39:1 delivery; crop in the edit.
- Several reference videos or voices in one shot: Kling 4.0 (5 videos,
  3 voices). Does not fit a non-English prompt that needs more than
  11,000 characters.
- An open-weight or self-hosted route: MiniMax H3 (open weight, seven
  tiers); check the licence line and the hosting cost first.
- A first still that the clip must grow from: Grok 1.5 draws one, or
  any image-to-video route given the supplied still; prefer the
  supplied still when a real product is in frame.
- A Gemini API key: Omni; Veo 3.1 is closed on that key.
- Price decides: Happy Wan at the maker's tier and resolution
  (0.05 to 0.28 USD a second), MiniMax Highspeed (0.06 a second at
  768P); compare at the same resolution and length, not the headline.
Near alternative: route through Higgsfield for one bill and one queue;
right when the pack's host routing row says so, wrong when a maker field
(a ratio, a voice) exists only on the maker's own API.

## Rules that hold across makers

- A field beats words. Duration, ratio, resolution and HDR are set in
  the request; writing "4K" or "2.39:1" in a prompt changes nothing at
  Kling and Omni, and loses to the field elsewhere.
- Name each input and its job ("keep the face from image 1"). An
  unexplained reference is guessed at.
- Every maker call is asynchronous and its result link is temporary
  (Alibaba 24 hours, xAI "temporary"). Download at once.
- Prices below are the maker's, in USD a second unless said. A
  Higgsfield price is a different figure; quote the one the route
  actually charges.
- No maker publishes a fault list. Behaviours the page states as rules
  sit under each maker. Faults seen in samples live in
  [fault catalogue](fault-catalogue.md).

## Arabic

No maker page read states Arabic text or Arabic speech quality. Omni
says only English is fully evaluated; Kling gives non-English prompts
less room (11,000 against 26,000 characters). Treat Arabic as untested
until a dated source says otherwise (source: video-index.md, 2026-12-11).
Never promise Arabic on-screen text or Arabic speech from a video
model; plan it as a post step, see
[Gulf pictures](gulf-method-pictures.md) and
[Arabic voice](sound-method-arabic-voice.md).

## What to refuse

- A 2.39:1 deliverable straight from any model here: crop in the edit.
- A Veo 3.1 request "through the Gemini key": that route is closed.
- A native 4K claim for Veo Fast or Lite (they stop at 1080p), or for
  Grok reference mode (it stops at 720p).
- Any "no faults" or "Arabic works" claim made from a maker page.
- A price quoted from a reseller without saying it is a reseller's.

## Not done

Kling concurrency and error-code pages, Grok per-resolution price
table and rate limits, the FLUX 3.1 reference field list, the MiniMax
audio billing line: not read. No call was made to any maker. No
`samples-*.md` maker files exist yet; sample-based faults stay in
[fault catalogue](fault-catalogue.md).

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
