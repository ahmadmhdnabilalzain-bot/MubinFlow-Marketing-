# Retries and rejected outputs

Use to set the attempts figure on every paid step. A retry is paid
again; a rejected output was paid for and is discarded.

## What the packs fix
- A generation step may be attempted twice at most; the engine refuses
  a third, and only the operator may allow one
  ([media generation](../../media-generation/SKILL.md), attempt
  budget).
- A failed or moderated request is not charged
  ([rate card](rate-card.md), [S11]); do not count it as spent, and do
  not plan on it either.
- Higgsfield's own budgeting note: about 1.5 attempts per keeper for
  stills, 2 to 3 for film [judgment]
  ([Higgsfield](../../higgsfield/SKILL.md), pricing). Film is held
  to the attempt cap of two.

## Attempts figures used on sheets [judgment]
- Still pictures (GPT Image 2.6): 1.5 per kept still.
- Film clips (Seedance 2.5): 2.0 per kept second, the cap.
- Voice-over (ElevenLabs): 3 takes per line, per language
  ([ElevenLabs](../../elevenlabs/SKILL.md), pricing).
- Music and sound: 2 takes, whole minutes billed.
- Film read (Gemini 4 Carbon): 2 reads per film, rough and cut.
- Claude runs: the 1.3 multiplier in [budgets](token-budgets.md).

## Rejected outputs by cause
Count where each falls: a face or hands fault (still, attempt 2);
a motion fault (film, attempt 2); Arabic text on screen (never asked
of a model; no retry cost); a brand colour miss (compositor, not a
re-generation). A rejection after the second attempt is not paid for
again: the step fails and the piece is escalated.

## Decision rules
- No figure in the packs: tag the rate `[judgment]` and say so.
- A client's package with known hard subjects (food, hands, cars,
  crowds): raise stills to 2.0 and say why on the sheet.
- After the first month, replace each figure with the logged mean
  attempts per kept output.

## Failure modes
- Planning a third attempt that the engine refuses.
- Counting refunded failed requests as spend, which overstates cost.
