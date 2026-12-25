# Third-party notices

Every dependency is MIT, Apache-2.0, BSD or ISC and pinned to an exact
version in `package.json`. Nothing here is a claim of compliance or
certification.

## Dependencies

- `zod` 4.6.7, MIT: the composition schema and property checks.
- `esbuild` 0.25.12, MIT: bundles the page runtime into one script.
- `playwright-core` 1.63.0, Apache-2.0: drives the pre-installed
  Chromium. No browser is installed by this package; the binary is
  found at `/opt/pw-browsers/chromium` or in
  `MARKETING_STUDIO_CHROMIUM`.
- `tsx` 4.23.15, MIT (development): runs the command line and the
  catalogue generator.
- `three` 0.187.0, MIT (the 3D unit, `three-d`, and the scene kit's
  `__kit/three.js`): the Three.js renderer for shots and for scenes
  that draw in 3D. Its notice is carried with the file it ships in.
- `vitest` 5.1.2, MIT, and `@types/node` 22.20.7, MIT
  (development, from the workspace root).

## Programs run, not linked

- FFmpeg and ffprobe, from the system: cutting frames, encoding
  (libx264), the sound mix, `loudnorm` and `ebur128`. They run as
  separate programs. The licence of a given FFmpeg build (LGPL or GPL,
  with x264 under GPL) depends on how it was built: check it before
  the render service ships its own image.
- Chromium, pre-installed in the environment, BSD-style licences.

## Fonts (fetched by `pnpm --filter @payroll/marketing-studio assets`,
not committed)

- IBM Plex Sans 2.0.0 (Regular, Bold), SIL Open Font Licence 1.1.
  npm package `@ibm/plex-sans`, integrity checked by the script.
- IBM Plex Sans Arabic 1.1.0 (Regular, Bold), SIL Open Font Licence
  1.1. npm package `@ibm/plex-sans-arabic`, integrity checked.
- The licence text is copied beside the fonts in `assets/fonts/`.

## Fonts for film titles (`src/titles/fonts`, committed)

All SIL Open Font Licence 1.1; each licence text sits beside its file.

- Cinzel 700, Jost 600, Archivo 600, Amiri 700 (Arabic), Reem Kufi 600
  (Arabic): npm `@fontsource/*` 5.3.1, the WOFF file unpacked to TTF.
- Inter Bold and Noto Sans Arabic Bold: copied from
  `packages/brand-kit/fonts`.

## Media

- The sound kit (`whoosh`, `tick`, `rise`, `hit`, a soft `bed`, and
  `pop`, `sub`, `click`) is synthesised by our own code in
  `src/sound` (`recipes.ts`, `signals.ts`, `kit.ts`) from seeds, so
  no outside sound file is used. No CC0 sound has been added: none
  was needed, and each would be listed here with its source.
- Test sounds (`bed`, `whoosh`, `hit`) and the stand-in picture and
  footage are made by FFmpeg itself in `scripts/make-sounds.mjs`: nothing is
  borrowed. The stand-ins are abstract light, not a real scene.
- The script also tries one request each for CC0 material on
  Wikimedia Commons: footage "Scud clouds 22 Aug 2021 Galley
  Common.webm" (CC0), photograph "Dubai skyline unsplash.jpg" (CC0)
  and "Villa-goth-exterior-huvudfasad-b60628.jpg" (CC0). Where a
  host refuses, the stand-in is used and `assets/media/SOURCES.txt`
  says which files are licensed and which are stand-ins. Tests always
  use the stand-ins in `assets/standin/`, so that their references do
  not depend on the network.

## Notes from the open-source survey

- HyperFrames sends usage telemetry and its main skill carries a
  usage beacon. It is not a dependency here. Anyone who runs it for
  comparison sets `DO_NOT_TRACK=1`, and its skill text is never copied
  into this repository.
- FFmpeg `drawtext` lost an Arabic letter in the survey: no Arabic is
  set with it. All text is set by the browser, which shapes Arabic.

## Test photographs (committed, small)

`tests/fixtures/bright.jpg`, `dark.jpg`, `busy.jpg` are 1800 px
JPEG reductions of three CC0 photographs from Wikimedia Commons:
"Villa-goth-exterior-huvudfasad-b60628.jpg" (a brick house under
cloud, bright and textured), "Dubai skyline unsplash.jpg" (dark with
lights) and "Downtown, Dubai (36714617205).jpg" (a busy night view). The
asset script fetches the same files (width 2400) for the compositions.

## Considered and not added

- HyperFrames (Apache-2.0): see `ADDING-A-FAMILY.md`, "Why the page
  renderer". Its timelines are built on GSAP.
- GSAP: terms of its own, not added. Wanted for: sequenced
  timelines and a text-splitting helper. Replaced by `easing.ts` and
  the frame functions of the components.
- Remotion: a fee above a small company size, the owner's decision.
  Not a dependency.
