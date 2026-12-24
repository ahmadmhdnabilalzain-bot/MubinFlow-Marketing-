# Playbook: the finishing pass (ids, colour, repair, glow)

Verified: 2026-12-14

Read for a job that arrives with 3D renders or old or noisy footage and
must leave as one clean, colour-true composite: the brief to the hand-in.

## Steps

1. Take in. List each file with its type, bit depth, colour space and
   the channels it holds (`playbooks/open-the-job.md`). A render with the
   beauty only is returned to its maker with the channel list of
   `exr-aovs-cryptomatte.md`.
2. Set the colour. Name the config and the working space; set data files
   to Raw; pick the view (`compositing-colour-viewing.md`). Write all of
   it into the pass.
3. Repair first, on the plate, before any element goes on: dust, scratch,
   banding, flicker (`film-defects-repair.md`); a clean plate beneath
   the edit (`library/h5/clean-plates-and-beauty.md`).
4. Matte. Cryptomatte for a render; the matte route of
   `library/h5/matte-craft-2.md` for a plate.
5. Integrate: light, shadow, lens, grain
   (`frameworks/light-shadow-reflection.md`,
   `library/h5/camera-match.md`); then glow and flare last, in linear
   (`glow-bloom-flare.md`).
6. Record the rejected routes (`alternatives-rejected.md`).
7. Test: the encode and phone test (`frameworks/phone-and-encode-test.md`);
   banding is checked after the encode, not before.
8. Hand in: the file list, the config, the view, the pass with the
   rejected routes, the log of each licensed element.

## Choosing

- Return the render to its maker: it holds beauty only.
- Repair on the plate first: old or noisy footage; before any element.
- Cryptomatte matte: a render with ids; plate matte route: a camera
  plate.
- Near alternative: grade the defects away; not for banding, which
  returns after the encode.

## Quality gate

All must hold, or the pass goes back:
- Every file has its colour space named; data files are Raw.
- No lossy compression on an id, a matte or a depth pass.
- Bands: no visible step in a sky or wall on the phone after the
  encode.
- Repairs sit inside masks; grain matches outside them.
- Glow was made in linear; no glow passes through a foreground object.
- Two rejected routes with a checkable fact each.
- Every claim of "true colour" or "true detail" is backed by a check
  (`frameworks/product-truth-and-honest-edits.md`).

## Worked example 1 (invented): Hazm Tea House, a pour shot

Brief: a 12 s product pour, 3D glass and liquid, on a phone-shot kitchen
plate; a Ramadan lantern glow; for Instagram and the shop screen.
Take in: the render held beauty and alpha only; asked back for depth,
normals and Cryptomatte (two ranks) and a light group for the lantern
rim. Colour: ACEScg, data Raw, the Rec.709 view. Repair: the plate's
wall gradient banded (26 levels over the frame width, as the ramp test
shows); fixed with half-float work and noise before the 8-bit write; the
encode test passed on a phone. Matte by Cryptomatte; the glass rim
picked by name. Glow in linear at gain 0.4, masked behind the cup.
Rejected: keying (no screen); regenerating the liquid (its colour moved
off the brand tea). Result accepted on the first return.

## Worked example 2 (invented): Qasr Al Ward Perfumes, old film

This run ends early.

Brief: restore a 40-second film of the founder's first shop, from a
single worn digital copy, for the shop's anniversary screen. The copy
has strong dust, a flickering light and a face in nearly every shot.
Test: median repair removed dust on the held shots; the face shots
moved too much for it, and only a restorer model (not used, 4pa) would
touch them; the flicker fix was fine. Gate failed on "true detail" for
the founder's face, and the person is a real person: consent and
likeness need the family's and the founder's say-so, which the pack
does not hold. Decision: do the dust and flicker only, keep the faces
as the copy shows them, say so in the hand-in, and offer a new scan of
the original film if it exists. The run ends here; no enlarged faces.

## Rejected alternatives (for the playbook itself)

- One long pass for all the jobs: a failure in one hides in the rest.
- Repair after the elements are on: the repair then cuts the elements.
- Glow before the grade: it is graded twice.
