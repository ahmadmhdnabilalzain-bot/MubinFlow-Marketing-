# Finishing tools from the makers: choosing

Read from each maker's own pages on 2026-12-11 (study files of that
date). "Not found" means the pages do not state it. No fact here
promises a Gulf-quality result: every Arabic claim below is untested.

- Background removal: [makers-finish-cutout.md](makers-finish-cutout.md).
- Dubbing, voice changer, isolator and lip-sync:
  [makers-finish-voice-sync.md](makers-finish-voice-sync.md).

## Choosing (by the job)

- Product cut-out with alpha: Bria RMBG 3.0 via its API (USD 0.018 a
  picture per Bria's blog, an estimate) or Photoroom `/v1/segment`
  (price not read). Avoid remove.bg claims: its page was not readable.
- Cut-out needing a shadow, region of interest or alpha-only mask:
  Leonardo `remove-bg` has those fields.
- Dub into another language: ElevenLabs dubbing v2 project flow, USD
  2.20 per source minute per language. Avoid it as proof of a Gulf
  accent: only one non-Gulf locale (`ar-EG`) is tagged.
- Make a voice sound like another: ElevenLabs voice changer v2. Avoid
  promising an Arabic or Gulf accent: none is offered.
- Match mouths to new audio: Sync, `sync-3` for hard shots, `lipsync-2`
  for plain talking heads. Avoid it for animals, tiny faces, still frames
  on the lipsync-2 family, or several faces with no speaker choice.

## Refuse or flag

- Refuse to send media of a real person to a dub, voice-change or
  lip-sync job without the person's written consent held on file.
- Refuse a Gulf-accent promise from any of these tools.
- Flag any price from a third-party page: use only the maker's, or mark
  the figure an estimate and run the maker's estimate call first.
- Flag licences: Bria RMBG 3.0 weights are CC BY-NC 4.0, so use the API
  for client work, not the weights.
- Never put keys, account names or client names in a plan.

## Order of work for a spoken Arabic piece

1. Clean the audio (voice isolator) if recorded in the field.
2. Dub or change the voice, then run the speech-to-text read-back and the reader
  panel.
3. Lip-sync last, on the final audio, one job per scene.
4. Re-check the whole piece with `viewer-av` and `audio-check` before release.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
