# Playbook: an interactive feature, brief to hand-in

Verified: 2026-12-14

**Trigger**: a client asks for AR, sound, a fluid type system or a
client-side data feature on a site you build or maintain. For other
work use the engineering playbook, `../f4/engineering-build-to-handoff.md`.

**Inputs**: the brief, the audience's devices (analytics or the
client's own figures), the brand files, the current page weights.

## Steps

1. Restate the job in one line and name the proof the client will see
   (a phone opening AR, a toggle that plays a cue, a heading that
   scales, a list that never shows stale data).
2. Pick the technique with `technique-choice.md`; write the rung, the
   near option rejected and why.
3. Set the budget: script weight, asset weight, first-paint limit
   (`../../frameworks/performance-budget.md`). Late-load heavy code.
4. Build the fallback first: poster image, silent page, fixed type,
   server-rendered list.
5. Build the feature in the method file: `ar-and-model-viewer.md`,
   `web-audio.md`, `fluid-type-and-fonts.md`,
   `js-modules-and-client-data.md`.
6. Run what can run here: desktop render, the fluid-type sum by hand,
   a console check, a weights table. Name what only a phone can prove.
7. Test on real devices or state the gap: one iPhone, one Android, one
   low-end Android for anything animated or 3D.
8. Accessibility pass: keyboard, reduced motion, zoom to 200 percent,
   screen-reader name for every control (`../j10/screen-reader-tests.md`).
9. Arabic pass: RTL layout, Arabic sizes, mirrored controls
   (`../../playbooks/bilingual-rtl-pages.md`).
10. Hand over with the engineering note: technique, why, weights,
    fallbacks, what was not tested, who renews paid tools.

## Quality gate

- Technique choice written with the near option rejected.
- Fallback exists and was opened with the feature off.
- Weights within budget; the heavy script loads late.
- Real-device result or a stated gap; no AR claim from a desktop run.
- Zoom, keyboard, reduced motion and RTL checked.
- Paid tools named "settled by the managing-director agent"; nothing
  bought or assumed.

**Engineering note** (hand-in): feature, technique and rung, files and
weights, fallbacks, test list with results and gaps, review date.

Examples: `example-showroom-ar.md`, `example-gallery-sound.md`.

## Choosing

- **Which method file**: AR goes to `ar-and-model-viewer.md`, sound to
  `web-audio.md`, type to `fluid-type-and-fonts.md`, client data to
  `js-modules-and-client-data.md`; pick the rung with
  `technique-choice.md` first.
- **Build the fallback first**, then the feature; the page must work
  with the feature off.
- **Real devices, or a stated gap**: one iPhone, one Android and one
  low-end Android for anything animated or 3D; otherwise the gap goes in
  the note.
- **Does not fit**: general engineering work; use the engineering
  playbook in `../f4`.
