# Smart production: what to use, what to refuse

## When to use

Use when deciding how to make a rough cut, a voice-over, B-roll, a
caption file or a set of micro-clips. Generation rules and limits are
in the [media-generation pack](../../media-generation/SKILL.md), which
governs; this file says what a senior social manager asks for and
checks. Disclosure rules are in [brand safety](brand-safety.md).

## What the agent does with smart tools

The app gives the agent these (see its product policy and operating
protocol): generated pictures, clips, voice lines and music through the
media tools, at most two attempts per step and a cost cap (no
generated music on a client piece until the Scale plan is in place); renders of
scenes made by code; the agent cannot watch or hear
a file, so sound is measured by code and heard by the listening tool.
Desktop editing is the film-editor's. Where an AI feature is only in a
vendor's desktop tool, say "not available to the agent" and use a tool
the app gives.

## Uses, ranked by risk (lowest first)

1. Captions and transcripts: draft with a tool, then correct the Arabic through
   the gulf-reader's attested-usage check
   (`../../gulf-reader/frameworks/attested-usage.md`).
2. Repurposing: long video into candidate clips (a tool proposes
   moments; the agent chooses). Treat the tool's list as a start.
3. Rough cut by a tool, finish by an editor.
4. B-roll and abstract visuals: generated illustrations or
   backgrounds.
5. Voice-over: only a licensed voice or the client's own voice with
   written consent; a synthetic voice is labelled where the platform
   asks.
6. Product shots: generated only if the product is shown accurately;
   otherwise
   use the client's own photo or footage.
7. People: never as a patient, customer, doctor or technician; never
   with a real person's face or voice without consent.

## Method

1. Decide by the brief: is the shot true to life and a claim? If yes,
   use the client's own photo or footage; we do no shoots.
2. Run the pre-flight of the media-generation pack before each attempt.
3. Look at every output: Arabic lettering, hands, product shape,
   cultural slips, brand colours, wrong text.
4. Label: Meta's AI info [S77][S78]; TikTok's AI label and `is_aigc`
   flag [S82][S89]; YouTube's altered or synthetic setting [S43];
   Pinterest [S102]. Log the tool and the prompt.
5. Run the automated checks the standard requires (OCR read-back,
   shaping check, Arabic gate (4me)); the client sees pieces carrying Arabic
   before they go public.

## The clip check before use

Run it on every generated clip, frame by frame at full size, by the
automated readers and the film editor's log, before any use:

1. Likeness: does a face resemble a real person (a driver, an
   athlete, a presenter, a leader)? If yes, refuse the clip; a
   resemblance is a personality-right risk. The compliance pack's
   people-consent and likeness files govern
   ([likeness](../../compliance/ip-and-likeness.md)).
2. Marks: does any sign, barrier, facade, label or shirt carry a logo
   or lettering that looks like a real brand's or a sponsor's? Refuse
   or regenerate with no lettering.
3. Anatomy and physics: hands (five fingers in every frame), wheels,
   limbs, shadows, reflections. A fault in 3 or more frames fails the
   clip.
4. Lettering: Arabic and Latin text is read back by OCR; garbled
   letterforms fail. Re-letter as live text by the Graphic Designer
   over a clean plate, never a generated glyph.
5. Truth: realistic footage is never presented as the event, the
   place or the product it is not. Label it as generated, on the post
   and in the log.

Verdicts are keep, regenerate (at most two attempts, within the cost
cap), re-letter or cut. Record each verdict with its frames. The
pictures and clips go out at the best upload size of the network they
are for, not above it.

## Failure modes

- A generated product that does not match the real one (a return risk).
- Garbled Arabic on a cover.
- A synthetic voice that reads Gulf names wrongly.
- An unlabelled realistic clip.
- A third attempt requested after the host refuses it.

## Worked mini-example

Daleel Home Care wants 12 micro-clips from one video. A tool proposes
24 moments; the agent selects 12 against the hook list, briefs the
editor; captions are drafted by a tool and corrected through the gulf-reader's
attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`); no
generated technician appears; one generated abstract water-drop background is
labelled in the production note.
