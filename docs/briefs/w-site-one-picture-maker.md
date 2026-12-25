ROLE: WORKER

# W-SITE-ONE-PICTURE-MAKER: website pictures, one maker, in layers (5cv)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 24 December 2026: website pictures always come from Nano Banana
3, because it gives them in layers that are easy to edit; "for the websites,
no images by code, no matter what". Rule: every picture generated for a
website, people included, is made by Nano Banana 3 and by no other model, not
even after a refusal. No website picture is drawn by code. A picture whose
parts move or are edited is split into layers. Social posts keep their choice
of makers (4zm). The client's own photos and real app screens stay real.
Letters, plain icons, charts of real figures and live 3D of a real model are
not "pictures drawn by code".

Branch claude/w-site-one-picture-maker, base claude/adoring-rubin-ijyjx6.
Push there only, no pull request. 90 minutes, a report at 45. No paid call:
stand-ins at the seam, and say plainly that the live proof is still owed.

## What stands in the way today

- `packages/media-gen/src/gen-models.ts` `pictureModelFor`: a picture of
  people goes to Muse Image 2, for a website too.
- `org/craft-handover.json` `pictureModels`; `tools/lib/picture-models.mjs`
  `otherModels`: after two refusals the next maker is tried.
- `tools/lib/website-makers.mjs` takes every model on the list.
- `layer-decomposition` and `segment` stand in `fal-schemas.json` with their
  price (`nb3-rule.mjs`), but no road calls them; `background`,
  the exact `image_size` and the thinking level are not sent either.

## Do

1. The service reaches the place that picks the model. For a website the
   answer is Nano Banana 3 for every kind of picture; any other name is
   refused with a plain reason, at each door that can start a picture
   (planner, runner, tools, remake). After a refusal the prompt is mended or
   the piece goes to the lead: never another maker. Two paid takes at most.
2. The layer road: split a made picture into 3 to 6 named layers (background
   first, hidden parts rebuilt, text never in the picture), estimated before
   and logged after like any paid call. Layers are stored beside the flat
   picture with their names, sizes and order. Check that they stack back to
   the flat picture, and that real transparency is there.
3. The builder takes layers for depth, pointer tilt and scroll, and an edit
   asked by the client touches the one layer. The concept says per picture:
   flat or layers, and why.
4. Drawn pictures: find every way a website could still ship one (inline SVG
   scenes, canvas, CSS shapes, shader pictures, library art, share cards,
   not-found page) and stop it at the build and at delivery. Extend the check
   that exists (`tools/lib/ui-bans.mjs`, `pre-make.mjs`, branch
   claude/w-code-backgrounds 663b4eb520): do not write a second one.
   A shader may light or move a real picture; it never is the picture.
5. A row in the owner's list of noes with a real attempt that was refused.
6. The clean pool page on pictures says the same in its first lines: send
   the words to the lead, do not edit that page.

## Done when

- Tests fail without the change: a website portrait goes to Nano Banana 3; a
  website order naming Flux or Muse is refused at each door; a double refusal
  never reaches another maker; a social portrait still goes where it went; a
  drawn scene stops the build; a menu icon and a chart pass.
- `npm run check`, the package tests touched and the website journeys pass.
- Report: hash, doors found, what each now does, what is not proved.
