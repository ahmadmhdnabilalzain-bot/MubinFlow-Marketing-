# Pre-flight checklist

Run before every attempt, the first included. Every item passes or
fails on evidence. If an item cannot be checked, the answer is
"cannot check": stop unless the file says otherwise. A failed item
is fixed before submission; a fix that costs nothing costs nothing,
a submission that spends an attempt on an unfixed item is the loss
the rule exists to prevent.

## A. The brief and the claim

1. The brief names the component, destination, language and use.
   Evidence: the brief text.
2. The claim the piece makes is true and approved. Evidence: the
   approved copy or claim record; no generated picture proves a
   claim (never-in-a-request.md).
3. If the piece shows a real person or voice, consent is on file for
   this use. Evidence: the consent record id. Missing: stop.
4. The piece is not one the template route can do (fallbacks.md).
   Evidence: one line on the sheet saying why generation is needed.

## B. Route and model

5. Route chosen: client photo, still then motion, or text only.
   Evidence: sheet line.
6. The model can do this kind of shot: the shot type does not hit
   two of the weaknesses in choosing-models.md. Evidence: sheet
   line naming the weaknesses that apply and how the shot avoids
   them.
7. Mode and model were read from the provider's own page today, and
   field names match (names differ between Kling 3.0 and Kling O3).
   Evidence: the page tag on the sheet.

## C. References

8. Every reference the model takes is attached: client product
   photo, character set, style reference. Evidence: URL list; all
   are public URLs where the provider needs them.
9. Each reference is of usable quality (references-consistency.md):
   sharp, product fills half the frame, size at least the output.
   Evidence: the analysis's technical data for each file. Missing
   data: write "reference not measured" and stop for that reference.
10. No stranger's face, trade mark or text-bearing object sits in a
    reference unless it is the client's own.

## D. Size and length

11. Aspect ratio, resolution and length are fixed from the
    destination's ceiling (`skills/platform-specs/delivery-ceilings.md`)
    and are the smallest that serve. Evidence: sheet values and the
    destination named.
12. Length is within the model's range (for example 4 to 15 seconds
    on Seedance 2.0, 3 to 15 on Kling 3.0 [S15][S18]; speech and
    effects have their own ranges, voice.md, sound-and-music.md).
13. Native sound is set on purpose (on or off).

## E. The request text

14. Order follows the model's guide; subject, action, setting,
    camera, light, style, length and exclusions are each present or
    deliberately empty.
15. No text, logo, lettering, brand name, artist name or quotation
    marks around speech (never-in-a-request.md). Clean space is
    asked for where the renderer will place words.
16. One moment, one camera move, slow action (video).
17. Colours are not asked to be exact; counts are not asked to be
    exact.
18. Nothing the provider refuses: no real person without consent,
    nothing that could trip moderation. If a topic is on the edge,
    ask before submitting.
19. Speech script: numbers, dates, prices and times written as
    words; names have dictionary or IPA entries (voice-arabic.md);
    length checked against the word count.

## F. The record

20. The sheet is open with attempt number, model, mode, parameters,
    request text, references, and the expected result written in
    one line (so the judging has something to compare with).
21. An `Idempotency-Key` is set [S10], and the budget file says
    this is attempt 1 or 2, never 3.
22. For a second attempt: the failure cause and the single change
    are written (second-attempt.md).

## Result

Pass: all 22 items pass or are not applicable with a reason. Fail
any item: fix it, or stop and take the fallback. Never "submit to
see".
