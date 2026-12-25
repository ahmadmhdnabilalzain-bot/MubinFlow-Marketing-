# CC1 Production: what the agents say, against the code

Unit CC1 of `docs/briefs/code-coverage.md`, read 2026-12-10 on
branch `claude/cc1-coverage`. Tables: `CC1-a.md` (generation, video,
film), `CC1-b.md` (motion, design, finishing), `CC1-c.md` (engines
and vendors). Nothing in a pack or in code was changed.

## Counts

"In" has a proving test named in the tables. Rows are machine
capabilities only; human judgement was left out.

| Pack | In | Part | Text |
|---|---|---|---|
| generation-specialist | 9 | 5 | 6 |
| media-generation | 10 | 3 | 1 |
| video-production | 3 | 6 | 3 |
| video-editing | 11 | 3 | 6 |
| film-editor | 5 | 4 | 2 |
| motion-design | 9 | 2 | 6 |
| graphic-designer | 11 | 4 | 3 |
| compositing | 4 | 1 | 8 |
| colour-grading | 6 | 3 | 2 |
| sound-design | 8 | 2 | 5 |
| blender | 9 | 2 | 9 |
| higgsfield | 8 | 2 | 4 |
| elevenlabs | 2 | 3 | 8 |
| gemini | 6 | 0 | 6 |
| studio-catalogue | 5 | 0 | 0 |

## What holds

The core path is real: a signed plan, `media_make` to Higgsfield,
Google, OpenAI and ElevenLabs, a viewer on each attempt, `film_finish`
on Blender with the delivery profile's checker, pictures through
`export-picture`, the brand kit, the studio and its sound. The
studio-catalogue pack is generated from code and matches it.

## Same capability in several packs (build once)

- Speech to text with word times: film-editor, video-editing,
  video-production (captions), sound-design, elevenlabs, gemini.
- Cut-out, relight, removal, enlargement, added frames: compositing,
  film-editor, graphic-designer, generation-specialist, higgsfield.
- Dialogue clean-up, isolation, voice changer, dubbing: sound-design,
  video-editing, elevenlabs.
- Stabilise, denoise, grade in a mask at finished quality:
  video-editing, compositing, colour-grading, blender.
- Scene kit renders, terrain, textures: blender, motion-design.
- Caption file for upload: video-production, film-editor.

## Ranked build list

1. **Speech to text with word times** (English and Arabic).
   Package: new adapter in `media-gen` (hosted) and the `edit`
   `speech` need. Size: medium. Fails first: captions on every film
   and reel, and any cut to speech.
2. **Caption files (SRT, VTT) and caption timing from words.**
   Package: `edit` or `delivery-profiles`. Size: small once item 1
   exists. Fails first: platforms that want a caption file; bilingual
   accessibility.
3. **Cut-out and matte of a subject.** Package: `media-gen` adapter
   for a matting service, behind `edit/refuse.ts`. Size: medium.
   Fails first: compositing a real product into a generated scene,
   the pack's main rule for product films.
4. **Reference pictures for GPT Image (edits endpoint).** Package:
   `media-gen/openai-image.ts`. Size: small. Fails first: a real
   product kept true in a still (product-fidelity).
5. **Enlargement and added frames.** Package: `media-gen` adapter.
   Size: medium. Fails first: a small client photograph for a large
   placement; generated film at 4K.
6. **ElevenLabs gaps: voice settings, long-text stitching,
   pronunciation, isolation, voice changer, dubbing, mp3-only.**
   Package: `media-gen` `eleven-*.ts`. Size: medium. Fails first:
   Arabic voice-over quality and clean dialogue.
7. **Local grade, stabilise, denoise on the finishing engine.**
   Package: `edit/engines/blender`. Size: medium. Fails first: any
   shaky or noisy client footage; a sky or face grade (the draft
   engine does it, Blender refuses).
8. **Relight and object removal.** Package: `media-gen` adapter.
   Size: large. Fails first: repairing a generated shot short of
   a reshoot.
9. **Scene kit: scripted multi-view renders, product geometry,
   terrain, textures.** Package: `scene-kit` (empty, `export {}`).
   Size: large (BC-A to BC-C). Fails first: product-on-white and
   place films without generated footage.
10. **Speech to camera, lip sync, avatar.** Package: `media-gen`.
    Size: large. Fails first: talking-head spokesperson films.
11. **Gemini viewer: JSON schema, system instruction, retry, price
    row for Neon, drift check.** Package: `viewer-av`. Size: small.
    Fails first: a viewer answer that cannot be read as data.
12. **Omni edit and extend; delete of Higgsfield files; other
    reference roles; character held across shots.** Package:
    `media-gen`. Size: medium.
13. **Print: CMYK, bleed, PDF/X.** Package: `brand-kit`, `finish`.
    Size: medium. Fails first: any print deliverable.
14. **Programmatic video and variant matrix** (a row of data to a
    film or a set of ad variants). Package: `studio`, `marketing`.
    Size: medium. Fails first: ad tests and localised sets.
15. **Alpha movie out, Lottie or Rive, device frames, Remotion
    route.** Package: `studio`. Size: medium. Fails first: overlays
    for a person's editor; app demo films.
16. **Content Credentials on the finished film.** Package: `finish`.
    Size: small to medium. Fails first: a claim of provenance on
    export.
17. **Resolve engine proof on a real licence; HDR; scopes.**
    Package: `edit`. Size: medium. Fails first: nothing yet, as
    Blender is the default.

## Notes

- A search of `packages/` was the test for "none"; a capability
  inside a vendor's console or MCP only is marked text.
- Higgsfield rankings in routing are marked "not yet our own test"
  in the code; that is part, not a gap in this table.
- `edit_look`, `edit_try`, `edit_render` are built and proved but
  not wired into the contract or the host: listed as part.
