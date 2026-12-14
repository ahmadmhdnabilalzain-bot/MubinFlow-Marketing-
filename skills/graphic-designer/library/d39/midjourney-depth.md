# Midjourney: parameters, style references and terms

Verified: 2026-12-14 (Midjourney's own help pages on the parameter
list, style reference, versions and terms of service read today;
nothing was generated here, the service is paid and needs the
owner's account).

Use when: a brief needs concept, texture or background images that
cannot be shot, and Midjourney is the chosen tool.
Not for: the choice of whether to use AI at all, disclosure labels
and the repair route (see [AI images](../../playbooks/ai-images.md));
the Higgsfield models (see the higgsfield pack).

Map: parameters from "Parameters"; looks from "Style references";
rights from "Terms"; the choice from "Choosing".

## Parameters

- Parameters go at the end, after the text, with a space before the
  dashes and no punctuation: `poppies --ar 2:3` works; `poppies--ar`,
  `- - ar`, `--ar 2:3,` and text after the parameter do not
  [S15805].
- The set: `--ar` aspect ratio, `--chaos` variety, `--no` things to
  leave out, `--profile` personalisation, `--quality`, `--repeat`,
  `--seed`, `--stealth`, `--public`, `--raw`, `--stylize`, `--sref`,
  `--sw`, `--sv`, `--tile`, `--version`, `--draft`, `--weird`,
  `--fast`, `--relax`, `--turbo`, `--iw` image weight, `--niji`,
  `--hd` or `--sd`, `--edit`, and video options `--motion`,
  `--loop`, `--end`, `--bs` [S15805].
- Version: V9 is the default, released 9 December 2026; prompts may
  be four times longer than in V8.2, text renders more reliably,
  `--thinking` adds reasoning, the 4K upscaler takes SD images four
  times and HD images two times to 4096 px, and `--tile x` or `y`
  repeats in one direction [S15807].
- Max aspect ratio is 14:1 (4:1 for HD images in V8.1 onward)
  [S15807]. Seed gives about 99 per cent identical results in V8.1
  onward [S15807].
- Omni Reference (`--oref`) is replaced by the Edit Model in V8.x;
  character reference `--cref` is for V6 and Niji 6 only
  [S15805, S15806].
- Rule: set `--ar` to the final crop first (see
  [formats](../../frameworks/formats.md)), then the version, then one
  variable at a time. Starting point: default version, `--ar`, no
  other parameter, four candidates. When to depart: add `--raw` when
  the model's own taste fights a brand look.
- Trap: `--seed` repeats a result only for the same prompt, version
  and parameters; changing a word changes the picture.
- Trap: text in the image is better in V9 but still not for
  Arabic or for legal copy; set real words as live text
  (see AI images playbook).
- Trap: a 14:1 banner is a generated ratio, not a delivered size;
  deliver at the platform's size (see platform-specs).

## Style references

- A style reference carries colour, medium, texture and light, not
  objects or people. Two kinds: an image, or a numeric style code
  from the library or the Style Creator; they can be mixed
  [S15806].
- `--sref <url or code>`; several are blended; in Discord a weight
  can be set per item (`URL1::2 URL2::1`) [S15806]. `--sref random`
  picks a code [S15806].
- `--sw` runs 0 to 1000, default 100 [S15806]. Version `--sv` has six
  versions in V7, default 6; `--sv 4` is the old V7 model, and codes
  made before the V6 to V7 change may need `--sv 4` or V6 [S15806].
- A style reference must come with a text prompt. Keep the text on
  content, not on instructions: "detailed portrait of a dog", not
  "the look of this image but a dog" [S15806].
- Rule: build a brand look as one reference image or code, saved in
  the log with the version and `--sw`. When to depart: when the
  look drifts across versions, pin the version and `--sv`.
- Trap: a reference taken from another brand's or artist's work
  carries the same infringement risk as copying it; use the client's
  own photographs or your own earlier generations (see
  [licensing](../../frameworks/licensing.md)).
- Trap: style weight and version settings are not compatible with
  moodboards [S15806].

## Terms

- You own the assets you create, to the fullest extent the law
  allows, with exceptions: obligations in the terms and third-party
  rights; and a company, or an employee of one, with more than
  1,000,000 US dollars a year in revenue must have a Pro or Mega plan
  to own its assets [S15808]. Check the client's revenue band before
  work starts; most UAE agencies' own revenue is not the test, the
  client's or the user's company is [judgment].
- Ownership persists after you cancel [S15808]. Upscaled images made
  by others stay theirs [S15808].
- Content is public and remixable by default; Stealth is part of Pro
  and Mega and is a best-efforts promise, and anything in a shared
  Discord room is visible to the room [S15808]. So confidential
  launch work needs a plan with Stealth and the web, not a shared
  channel.
- You grant Midjourney a perpetual, worldwide, sublicensable licence
  to your inputs and outputs [S15808]. Do not upload a client's
  unreleased product or a person's photo without their release (see
  [photo release](../../frameworks/photo-release.md)).
- You warrant you have rights to what you upload, including consent
  of anyone depicted in Editor and Video inputs [S15808].
- Rule: record plan, date, version, prompt, parameters and the
  revenue check in the AI log. Not read: the Midjourney commercial
  indemnity (none was found on these pages); assume none.

## Choosing

- Concept boards for a pitch, nothing published: Midjourney, any
  plan, Stealth off is fine if nothing confidential is in it.
- Hero image for a large client's campaign: only on Pro or Mega,
  Stealth on, with the log; and ask whether a licensed photograph
  would carry less risk (see [image source](../m7/choosing-image-source.md)).
- A seamless background: `--tile`; a one-direction border: `--tile x`.
  Near alternative: pattern built in vector, when it must print at
  any size.
- Brand-consistent set of eight: one style reference, pinned version.
  Not a different prompt each time, because the look will drift.
- A face or an Arabic line: not Midjourney. A photographer, a
  licensed model and a native lettering artist.
