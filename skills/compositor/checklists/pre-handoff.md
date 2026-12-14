# Checklist: before the composite pass goes to the Film Editor

Each item passes or fails on evidence. Mark the evidence beside it.

## Authority

- [ ] The `production-plan` declares `piece-needs-compositing`; the
      line is quoted.
- [ ] The `rough-cut` is signed; no shot's in or out point has moved.
- [ ] Every paid task is an asset of the signed `generation-plan`, with
      its id, and the sum is within the estimate.

## Each shot with work

- [ ] A block exists with work, method, route, measures and numbers.
- [ ] Before and after are of the same frames and open.
- [ ] The Alternatives rejected block names the route chosen and two
      not taken, each with a checkable fact, or says why not.
- [ ] Measures were taken at the first, middle, last and worst frames.
- [ ] Matte: halo, fringe, holes and flicker are inside the limits of
      the matte-quality framework.
- [ ] Insert: contact shadow present; shadow direction agrees with the
      plate; blacks, neutral cast, grain and edge softness match within
      their limits.
- [ ] Track: slip within 2 px at a frame 1080 px wide (a 1080 x 1920
      vertical), scaled to the delivered width, on four frames.
- [ ] No pixel of the plate outside the work area changed (compared
      before and after).
- [ ] Phone-size view at normal speed shows no swim, shimmer or boil.

## Truth

- [ ] The product's shape, size, label and colour match the supplied
      photographs; the label reads character for character as the
      supplied artwork and its colour difference is inside the limit.
- [ ] No mark that tells the truth was removed; no result, endorsement
      or claim was composited.
- [ ] No real person's face or body was altered beyond clean-up
      without consent on file.
- [ ] Sources that carried Content Credentials are listed; the state of
      each output is recorded as known or "Not known:" with an owner;
      no manifest was removed on purpose.
- [ ] Each handed file has the cut clip's size, rate and frame count
      (counted), a stated colour space and range.
- [ ] Generated or altered shots are listed for the labels.

## EXR files (numbered, run in order)

1. Open one frame's header (`exrinfo`). Compression is lossless
   (ZIP, ZIPS, PIZ, ZSTD or HTJ2K) for every master, plate, matte, id
   and depth file. Fail on B44, DWA, PXR24 or LJ2K.
2. The receiving tool read one frame of that codec today. Fail if
   not tested.
3. `colorInteropID` matches the package (`lin_ap1_scene` for ACEScg;
   `data` for ids and depth; never guessed). Chromaticities and the
   ST 2065-4 flag only on an ACES2065-1 file.
4. RGC state is written in the return note (applied, not inverted).
5. Worked case: a sequence tagged `lin_rec709_scene` by the tool's
   default, in ACEScg values. Fix the tag, re-open frame 1 and the
   last frame, and note it in the pass.

## Honest limits

- [ ] Everything a tool only measured is not claimed as looked at;
      what no one saw or heard is written "not checked".
- [ ] Every hard matte, roto, hero face and service result is marked
      `held for machine check`, with frames and hours.
- [ ] Declined and changed shots each carry the rule and the
      alternative.
- [ ] The outcome counts add up to the shots in the rough cut.

## Hand-off

- [ ] File names let the Film Editor place each change by shot and frame
      range.
- [ ] Open items list every held shot with an owner and a date.
- [ ] Lines are at most 80 characters in the pass.
