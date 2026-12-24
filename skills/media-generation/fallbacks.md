# Fallbacks and what the client is told

Fallbacks run in order of cost, cheapest first. Go down the order
when generation is wrong for the piece, or when the second attempt
of a step fails. Never go back up to "one more try". Every fallback
that makes media with a paid call draws on the same piece's ceiling
(attempt-budget.md): steps already spent stay spent, and nothing
gets a fresh budget.

## The order

1. **A template render from the client's own pictures.** The
   renderer lays the client's real photo, real logo, real words and
   price on a template, with the motion a template offers (slow
   zoom, pan, fade, reveal). The product is the product, and Arabic
   and English lettering come from the client's files. No generation
   call is made, so no budget is drawn.
2. **A simpler shot.** The same piece, with a shot the model can do:
   a still instead of a clip, wider instead of close, one slow move,
   no hands, no crowd. It is made only with a step the header already
   holds and the ceiling allows. A step cannot be added after a
   failure: otherwise it is not made.
3. **Drop the piece**, with the words below.

## When to go straight to a template (no generation)

- The piece shows the real product, dish, premises or a real person
  and a good client photograph exists.
- The piece is mostly words, prices, a list, an offer or a date.
- The result must carry an exact brand colour, logo position or
  packaging text.
- The piece needs a hand, a crowd, a precise count, a long take or
  fast action and no simpler shot serves.
- Consent for a likeness or voice is missing
  (`video-production/permits-and-consent.md`).
- The client's photographs are too poor to serve as references and a
  fresh photo can be asked for.

Write on the sheet "template render: <why>". Delivering without a
generation is a success. [judgment]

## When a second attempt fails

1. Record the verdict and evidence.
2. Check whether editing rescues the result (trim, crop, cover a
   corner with the renderer's overlay). If so, accept with the
   editing instruction. This needs no paid call.
3. Otherwise take fallback 1 if the client's pictures serve; else
   fallback 2, if the header holds the step and the ceiling allows
   it; else fallback 3.
4. A third attempt is the managing director's decision only. The
   request goes to your manager, who passes it to the managing
   director with the sheet, the reason and the effect on cost; it is
   never assumed. [judgment]

## What the client is told

Plain words, no mention of attempts, models or cost. Draft for the
account manager to release:

- Template: "We have built this piece from your own photograph so
  the product appears exactly as it is, with your wording and price
  in your own font and colours."
- Simpler shot: "We simplified this scene so it looks right on
  screen. The message and timing are unchanged."
- Dropped: "We removed this piece from this round because it would
  not meet the quality we want to put under your name. We propose
  this in its place: <replacement>."
- Arabic template line: "اعتمدنا في هذا التصميم على صورتكم الأصلية
  ليظهر المنتج كما هو تماماً." (We used your original photograph so
  the product appears exactly as it is.)

Rules for the wording: never say a model could not do it; never
promise a later retry; never say a generated piece is real. The
client releases (release level, LEDGER 4a): the agent drafts.

## Failure modes

- Chaining "simpler" shots: each paid call draws on the one ceiling.
- Dropping a piece the client's photo could carry.
- Telling the client about attempts or credits.

## Choosing

- The piece shows the real product and a good photograph exists: go
  straight to a template; do not spend a generation first.
- The shot needs hands, a crowd, an exact count or a long take: template
  or a simpler shot; these are known weak points, not bad luck.
- Attempt 2 failed but a trim rescues it: accept with the edit; it needs no
  paid call and is the cheapest fallback.
- Neither pictures nor an allowed step remain: drop the piece with the
  plain words above; a weak piece under the client's name costs more than a
  missing one.
- Never choose a fallback by what is cheapest alone: the order is by cost
  but the first that keeps the brief's meaning wins.
