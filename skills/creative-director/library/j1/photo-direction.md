# Framework: art direction of photography

Shoot and set parts: advice only: not a service we sell. Our stills are
generated or are the client's own photographs.

Verified: 2026-12-14

## When to use

Use it when a brand needs the client's own or generated stills and you must
brief the photographer, the stylist and the retoucher, or judge their
work. It extends [imagery and motion](../../frameworks/imagery-motion.md)
(five decisions) with the craft behind each decision. The photographer's
test frames and the client's usage always override a figure here.

## Method: the shot brief in six calls

1. **Job of the picture.** One sentence: what must a viewer feel or do
   at the size it is seen? A hero seen at 1,200 px wide and a
   thumbnail seen at 150 px need different framing.
2. **Light.** Name the source, direction, quality and time. Hard sun
   gives edge and short shadows at noon (Gulf noon is flat and harsh:
   shoot early or late, or flag and diffuse) [judgment]. Soft window
   or large diffused source flatters skin and food. Say "key from
   camera left, soft, fill at 1 to 2 stops under, no hard shadow on
   the face" rather than "natural look".
3. **Lens and depth.** Wide (24 to 35 mm) places the person in the
   room; 50 to 85 mm renders faces closest to how people see them;
   long (100 mm and up) compresses and isolates. Depth of field
   falls with a wider aperture, a longer lens and a closer subject
   [judgment]. Ask for the aperture band, not "blurry background".
4. **Casting.** A named or real person is shown only in the client's
   own photograph with consent. For generated people write age, look,
   clothes and manner from the brand and the role. Consent and release forms are
   signed before the shoot ([rights](../../checklists/pre-handoff.md)).
5. **Styling and props.** Wardrobe, colour palette (list the three
   colours to keep out), surfaces, props, hands. Modest wardrobe
   rules for the client are written down on the brief, not guessed
   on the day ([cultural review](../../checklists/cultural-review.md)).
6. **Retouch brief.** Allowed: dust, flyaways, colour match, skin
   evenness that keeps pores. Not allowed: reshaping bodies, changing
   the product's colour, removing real defects a claim depends on
   ([honest picture](../../frameworks/honest-picture.md)).

## Starting points

- Frames to ask for per set: wide establishing, medium, close detail,
  and one "empty" frame with copy room, in each of 1:1, 4:5, 9:16 and
  16:9 safe crops [judgment].
- A day of stills for a catalogue runs to 20 to 40 finished frames,
  fewer with models and set changes, more for flat product on white
  [judgment]; the photographer's day sheet gives the real number.
- Product on a reflective surface needs a polariser or flagging: ask
  how the reflection will be controlled, not whether it will.
- Tethered shooting (camera to a laptop) lets you check focus, light
  and crop at 100 per cent on set; ask for it on every paid day.
- Colour: shoot a grey card or colour chart in the first frame of each
  lighting set, so the retoucher can match without guessing.

## Run here

`scripts/crop-check.mjs 6000 4000 9 16 1080` ran: a 6000 x 4000
frame cropped to 9:16 keeps 2250 x 4000 and loses 62.5 per cent of the
width, so the subject must sit in the centre. The shot-day arithmetic
is in `scripts/craft-checks.mjs shotday`. No camera work was done.

## Trap

Briefing with mood words ("warm, authentic, premium") and then
rejecting the frames. Mood words are not a brief; give the reference
frame, the source, the lens band and the "never" list.

## When to depart

Depart from the six calls when the picture is a documentary record
(a site progress shot, an event): then the job is accuracy, light is
what is there, and your only calls are coverage and consent.

## Choosing

- **Location, natural light.** Fits lifestyle, hospitality and real
  places; does not fit a product needing identical light across 200
  frames, because the sun moves. Nearest alternative: a studio.
- **Studio, controlled light.** Fits packshots, catalogues, repeatable
  sets; not for a sense of place. Why not location: cost per frame
  falls and repeatability rises in the studio, but life drains.
- **Hybrid** (studio product, location plate, composited). Fits a hero
  that needs both a perfect product and a real skyline; costs
  composite hours ([CGI and VFX](cgi-vfx-direction.md)).
- **Stock or free library.** Never (4sg): generate the picture or use
  the client's own photograph.
- **Generated.** Fits scenes and variants. A client's real product is
  held from their photograph, never drawn from words ([smart
  assets](../../frameworks/ai-asset-direction.md)).

Selection test: a clinic wanting trust in a week sends its own
photographs of real staff, never a generated face for them.
