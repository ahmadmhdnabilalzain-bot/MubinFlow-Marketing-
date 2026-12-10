# AI film study (FM1), part 2: four documents from the owner

Read 2026-12-10 through the lead's digest. Cited by title and page; no
file is copied or committed. Part 1 is `docs/research/ai-film-1.md`.

Documents:

- "AI Filmmaking Master Guide", B. Karasu (BKFILM Workshop), 75 pages,
  undated. Real production method, by an independent director and editor.
  Cited as Master Guide.
- "AI-powered Video Editing Workshop", S. Qi, Lingnan University, 23
  slides, undated. Thin; prompt contrasts and a tool list only.
- "Film Production Artificial Intelligence Use", T. Davaasambuu, Art and
  Design Review 13(3), 210 to 220, 28 July 2025. A literature review;
  context on labour terms, not technique.
- A 48-page compilation of web articles (untitled), including a
  step-by-step AI film pipeline, a prompt framework post and a
  platform tutorial. Cited as the compilation. Much of it is promotional.

Only the Master Guide and one platform tutorial in the compilation hold
real method. Model names, versions and prices in them are vendors' dated
claims and are not used here. The owner's rule (`LEDGER.md` 4db) is that
we never use cheap models, so the cheap-to-expensive model ladder in the
compilation is not taken; the model choice is in `choose-the-model`.
Films are made at the platform's delivery size, with no 4K unless the
client's brief asks in writing (`LEDGER.md` 4dc).

## What we took, with where it came from

1. Plan on usable seconds. Estimate low, typical and high attempts for
   each shot class; a 10-second generation may give about one valuable
   second; log hours, attempts and usable seconds (Master Guide, pp. 10
   to 12, 26, 33).
2. One proof scene first, from reference to export, watched at speed
   (Master Guide, p. 11).
3. A scene brief before generating: the one change, point of view,
   essential action, sound cue, target duration (Master Guide, pp. 6, 7,
   68 to 73).
4. Two prompts per shot: still brief and motion brief; the chosen still
   stays linked to each take (Master Guide, pp. 28, 29).
5. One reference, one job (face, dress, room); a character bible as the
   single source of truth (Master Guide, p. 14; compilation pipeline, p. 5).
6. Wardrobe and prop state tracked per shot, including which hand holds a
   prop (Master Guide, p. 16).
7. Map the room before coverage; mark eyelines on the wide; set reverses
   from the same side; bridge a deliberate axis change (Master Guide,
   pp. 17, 18).
8. A storyboard as a 3 by 3 or 3 by 4 contact sheet in edit order before
   producing angles (compilation pipeline, p. 8; Master Guide, p. 27).
9. Pacing by shot class: establishing 3 to 5 s, dialogue and action 2 to
   3 s, feeling close-ups 3 to 4 s (compilation platform tutorial, p. 32).
10. When a generated payoff looks cheap, change the viewpoint or cut and
    imply it; a good reaction can hide a seam (Master Guide, pp. 37, 39,
    41 to 44).
11. Sound built from the ground up as separate dialogue, effects and
    music tracks with room tone; tell the video model not to make
    music; spot sound on a worksheet (Master Guide, pp. 47 to 53, 71;
    compilation pipeline, p. 9).
12. Review at three scales (frame, scene speed, whole film), log the
    scale and screen the real export (Master Guide, pp. 45, 60, 66).
13. Worksheet fields: scene brief, take log, continuity review, sound
    spotting, delivery (Master Guide, pp. 68 to 73).
14. A shared style header plus a self-contained prompt per shot; a
    seven-part director prompt with a KEEP line (workshop slides, pp.
    14, 15; compilation, p. 20, a post by a practitioner).
15. Archive a master, a viewing copy, prompts, references, take log and a
    rights record (Master Guide, p. 61).

## What these documents do not cover

The digest says none of them cover first and last frame chaining, seeds,
trained identity or LoRA, turnaround methods beyond "reference images",
lip-sync mechanics or upscaling settings. Those stay sourced from part 1.

## Governance noted

Labour-agreement terms in the review paper (consent for digital
replicas, disclosure of AI material) support our rules: people are AI
characters, consent rows for any real likeness, disclosure through
`compliance`. They are secondary claims.

## Where it landed

- `skills/generation-specialist/playbooks/make-a-full-film.md`: money
  and time, scene brief, room map, storyboard sheet, two prompts,
  references, style header, pacing, payoff, sound, size rule.
- `skills/film-editor/playbooks/cut-for-continuity.md`: three scales and
  the worksheet fields.
- Evals M12 to M15 and N8 in both packs.
