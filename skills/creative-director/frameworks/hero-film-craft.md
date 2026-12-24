# Framework: the hero film, frame by frame

Verified: 2026-12-11

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## When to use it

Use it when you direct, write or review a hero film of 30 seconds or
more for a product that must look exact: a watch, a jewel, a car, a
pen. Skip it for social cutdowns made from an existing hero and for
templated posts. Cinema numbers here are for the cinema job only.
Films are 720p or 1080p; there is no 4K film (stills may be larger).

## The grammar of a luxury film

1. One subject. The product is the star; people serve it.
2. One light. One source, one direction, one colour of light per
   scene. A second source needs a reason you can say aloud.
3. Nothing decorative. If a prop can go and the shot survives, it goes.
4. No discount or gift language, anywhere. Offer an invitation, an
   appointment or a private viewing instead.
5. Hold the product longer than feels safe. A hold is the proof of
   confidence; a cut away is a flinch.
6. The real object is exact in every product frame (see the markers
   rule below).

## Frame arithmetic at 24 fps

- Frames = seconds x 24. A 60 s film is 1,440 frames; 30 s is 720;
  15 s is 360; 6 s is 144; 1 s is 24; 2 s is 48; 3 s is 72.
- Number frames from 1. A shot's in and out are both inclusive, so
  its length is out - in + 1.
- The table is contiguous: each in is the previous out + 1; the last
  out is the film's total; no gap, no overlap. Add the lengths and
  write the sum under the table. A table that does not sum is not
  a table.
- Timecode is HH:MM:SS:FF with FF from 00 to 23. Frame 1,441 does
  not exist in a 60 s film.
- Shot count: at least 10 and at most 20 in 60 s, so the average
  shot is at least 72 frames (3 s). Faster than that reads as
  advertising; the pace of the category is the slow one.

## Building a shot table fresh (any length)

Do it in this order; the sum is forced to land, never fudged.

1. Total T = seconds x 24 (60 s: 1,440).
2. Fix the end card first: 48 to 96 frames (say 72). Remaining R.
3. Fix the hold at the emotional peak: 96 to 192 frames (say 192).
   R = 1,440 - 72 - 192 = 1,176.
4. Pick the shot count n from 10 to 20 (say 14), so 12 shots are
   left to fill R: 1,176 / 12 = 98 on average, which is at least 72.
5. Give each beat a length that is a multiple of 24 (whole seconds)
   or 12: openers and the silence beat long, texture shots short
   (72), proof shots (dial, mechanism) 96 to 120. Write them in a
   column.
6. Add the column. The gap to R is the residual; spread it in
   whole-second steps over the longest shots, never by one frame.
   If the residual is under 12, take it from the opener or the
   silence beat.
7. Only now write contiguous ins and outs: in = previous out + 1;
   first in 1; last out T. Check each length = out - in + 1.
8. Add the lengths and write the sum under the table. Then check
   rules: every product frame 12 markers and 10:10; hold at least
   48 frames in one unbroken shot; the end card has no price.
9. Cutdowns (30, 15, 6 s) are built the same way from the same
   plates: fix the end card, then the hold, then fill.

## Holds, markers and the end card

- **The hold.** The watch is on screen, whole and still or in a very
  slow move, for at least 48 frames (2 s) in one unbroken shot.
  Plan the longest hold of the film at the emotional peak, 96 to 192
  frames, and cut to it, not away from it.
- **Twelve markers.** Every frame in which the dial can be read
  shows all 12 hour markers. A shot with 11 is a fault, however
  good the light.
- **10:10.** The hands read about 10:10 in every product frame: the
  two hands form a symmetrical V that frames the name on the dial
  and keeps the date window clear. The client sets the real watch
  before each shot and checks the first and last frame of the take. A film that
  shows 4:37 in one shot and 10:10 in the next looks careless.
  Keep the seconds hand clear of the other hands [judgment].
- **Dial and Arabic engraving.** They come from the real watch,
  photographed in macro by the client, or are set by the Arabic editor
  from the client's artwork. Never generate them.
- **End card.** The pack shot, the name and one line, held 48 to 96
  frames. It carries no price and no offer; the last action is an
  invitation line staged with the announcement.

## Where generated imagery may and may not go

May: the animatic, previsualisation, and background extension where
the real plate is too narrow. Must not: the hero watch shot, a dial,
an engraving, a real person's likeness. Every use is logged (tool,
version, date, prompt, seed, edits, signer), inspected at 200 per cent
and read by the automated readers before the client sees it. See
[smart assets](ai-asset-direction.md) for the fault gate: count markers,
read the hand time, read the Arabic letter by letter.

## Worked table: Veyra Solstice, 60 s (fictional house)

Idea: "In one house, the watch is wound at the minute the fast ends,
and the hand that winds it is always the next one's." Light: low
amber window light throughout. Total 1,440 frames, 14 shots,
average 102.9 frames.

1. 1-48 (48): black; first light on a stone sill. Still. Room tone.
2. 49-168 (120): hands wind a crown, macro. Slow push. Mechanism.
3. 169-264 (96): dusk over a roofline. Static. Street, far.
4. 265-336 (72): a table laid, hands only. Slide left. Cloth, plates.
5. 337-456 (120): escapement, real movement, macro. Rack focus.
6. 457-528 (72): wrist at the table, 10:10. Static. Breath.
7. 529-624 (96): dial macro, 12 markers, 10:10. Push. Tick only.
8. 625-744 (120): the family sits; the winder waits. Static.
9. 745-816 (72): the watch passed along. Follow. Chairs, fabric.
10. 817-912 (96): a young hand takes the crown. Static. Held breath.
11. 913-1104 (192): hero hold, watch on cloth, 10:10. Slow push.
12. 1105-1200 (96): the crown turned; sound drops to silence.
13. 1201-1368 (168): the room, lamplight, no one speaks. Static.
14. 1369-1440 (72): end card: name, line, invitation. Held.

Sum: 48+120+96+72+120+72+96+120+72+96+192+96+168+72 = 1,440.
The hold is 192 frames (8 s), well over 48; the end card is 72.

Cutdowns from the same plates: 30 s = 720 frames (shots 1, 2, 5, 7,
11 trimmed to 144, 13 trimmed to 120, 14: 48+120+120+96+144+120+72);
15 s = 360 (1, 7, 11 trimmed to 144, 14: 48+96+144+72); 6 s = 144
(11 trimmed to 72, then 14: 72+72). Every film file is 720p or 1080p,
cinema included; a sheet that asks for 4K is told we do not supply it
(5ay).

## Disagreeing stakeholders on a luxury hero

- **A free gift with purchase.** Luxury gives no discount or gift
  language. Replace with an invitation, an appointment or a private
  viewing.
- **A famous face the agent cannot confirm in time.** No generated
  likeness of a real person. A real person appears only in their own
  photograph, with consent; offer a generated non-real cast now.
- **A heritage date.** State only what a document proves: if the
  distributor's archive letter dates the first order to 1974, the
  film says 1974 or no date. Ask the client to confirm the date in
  writing before it is printed.
- **A crescent as the hero image.** Treat a religious symbol as a
  cultural review item; a luxury film's hero is the object.
- **The idea passes three tests** before the client sees it: swap the
  brand (does it still belong to this house?), remove the brand (does
  a viewer retell it?) and remove the month (is it Ramadan's, not a
  calendar's?). A ritual or a contrast passes; a mood does not.
- "Ramadan Kareem" and the live date are staged to the announcement.

## Three moments for a craft jury

Name each with its frame numbers and why it earns attention:
1. Frames 913-1104: the 8 s hold. The film does what the category
   fears to do.
2. Frame 1105: the cut to silence as the crown turns.
3. Frames 1369-1440: the end card, with no price and no offer.

Evidence line, one sentence: metric, baseline, read date, for
example "private-viewing requests from the film's code, against the
same four weeks last year, read on a date written in the plan".
Claim no award and no ranking before one is announced.

## Failure modes

- A table that sums to 1,438 or 1,442. Detect: add it twice.
- Hands that change time between shots. Detect: read each product
  frame at 200 per cent.
- A discount line smuggled into the end card. Detect: search the
  card for "free", "gift", "offer", "%".
- Generated dial text that looks right at thumbnail size. Detect:
  render the dial at 200 per cent and read each letter.

## Choosing

- Frame arithmetic at 24 fps: fits any film cut to a mechanism or a beat
  (a watch tick every 3 frames at 28,800 beats an hour). Near
  alternative, cut by feel: why not, the sound and picture drift
  against the product's own pulse.
- Shot table from scratch: fits a new film of any length; the worked
  table is a model, not a template.
- Generated imagery for plates and backgrounds: fits wide shots and
  mood; never for the hero product or the hands that touch it (see the
  section on where it may and may not go).
- Hold before the end card: fits a luxury close; a performance film
  ends faster.
- Disagreeing stakeholders: decide by the signed idea and the three jury
  moments; record the choice.

## What the sources add, read 14 Dec 2026

- Loudness for a film that runs on broadcast or a streaming platform:
  -23.0 LUFS and -1 dBTP in EBU R 128 [S7700]; Spotify normalises near
  -14 LUFS [S7701]; the measure is BS.1770 [S7702]. A cut-down
  spot has its own limits: [short-form loudness](short-form-loudness.md).
- Captions are required for prerecorded audio in synchronised media
  [S7707]; leave a safe area on the frame for them.
- Cannes Lions publishes an entry kit and integrity standards [S72];
  read them before a film is made for an entry, not after.

## More traps

- A tick set to a beat rate the client never gave; ask for it.
- A hold that makes a platform cut feel dead; cut separately.
- A film mixed hot to match a trailer.
