# Creator-style handheld, selfie and POV footage

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Verdict: **Route with a limit**

Gap code: G11 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool and model: Higgsfield, Seedance 2.5 in `omni_reference` mode, 9:16,
  720p, 8 s, `generate_audio` on. Draft at 480p first (`draft` true, finalise
  within seven days).
- Inputs from the client: the product or shop front photographs (3 angles) and
  the logo. The character is ours: one invented character sheet (see G18/G04
  route in GC1).
1. Make the character sheet and put it, with the product photographs, in
   `image_references`; the first frame is `start_image`.
2. Prompt in phone language: "handheld phone footage, slight shake, front
camera, natural window light, no stabilisation", one action per 8 s.
3. Make 3 attempts at 480p draft, finalise the best at 720p; deflicker with
the catalogue tool `video_deflicker` if the grain pulses.
4. Add phone grain and a light shake in the film editor, not in the prompt, so
every clip matches.
- Limit, said plainly: hands holding a phone, and the phone screen itself, are
  the weak point. Keep the phone out of shot (the camera is the phone), show
  hands only on the product, and cut away when a hand warps. The look will
  read as "AI creator video", not as a shot on a real phone.
- If a client needs real phone footage, they film it; we edit it. That is
  always available.

## Evidence

- Higgsfield catalogue, Seedance 2.5 entry, read 2026-12-10 (listing above):
  reference, start-image and draft modes exist with the audio option.
- The Marketing Studio model in the same catalogue is built for UGC, unboxing
  and product-review ads from an avatar, 12 to 15 s, 9:16. It is a second
  route for creator-style ads with one product.
- A dated public sample at the needed quality has not been viewed. The proof
  test PT15 is the first look.

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  https://cdn.higgsfield.ai/marketing-studio-v2-ugc/
  5a9ba7c1-144b-4158-8582-47548837dd85.mp4
  Shows: Higgsfield Marketing Studio UGC preview, handheld retail shot, spoken
  line.
  Meets the bar: Yes, partly (4 of 5). Read as real handheld phone footage;
  hands and product stable; mouth matched. This is the only sample that clears
  the bar.
- Link:
  https://cdn.higgsfield.ai/marketing-studio-v2-ugc/
  0307d62d-efd8-4906-9162-be99158d25fb.mp4
  Shows: Same product, kitchen selfie with a protein bag.
  Meets the bar: No (2 of 5). Product label text came out garbled (00:00 to
  00:06) and the resting hand deformed on the pack (00:02 to 00:05). So
  packaging text must be composited from the client plate.

Result: One of two official UGC samples clears the bar. Verdict stays Route
with a limit; the limit is packaging text and hands on the product, so labels
are always composited from the plate.

## Cost per piece

- Seedance 2.5 8 s at 720p: about USD 2.74 a clip; with 2 extra attempts about
  USD 8 a keeper at the draft-then-final pattern (drafts at 480p are cheaper;
  quote with `/estimate` before the run).
- Marketing Studio route: credits quoted by `estimate_video_cost`, not read
  here.
