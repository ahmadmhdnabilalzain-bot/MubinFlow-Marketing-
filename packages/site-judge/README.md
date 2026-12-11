# site-judge

Lets the web developer agent see its own site as a visitor does.

    pnpm --filter ./packages/site-judge judge <build-dir> --out <dir>

It serves the build on 127.0.0.1, opens it in the pre-installed
Chromium and, for desktop and phone sizes in English and Arabic
(`?lang=ar`, Arabic locale), records a scroll-through video, key-frame
screenshots, frame rate during scroll, Largest Contentful Paint, layout
shift, total bytes and WebGL upload size. It also checks the
reduced-motion and no-WebGL forms. Output: `sheet.md` (numbers filled,
scores for a reviewer under concept, craft, motion, 3D, type, detail,
performance, accessibility, Arabic, mobile) and `pack.json`.

Options:

    --pages / /services /book   judge each path (default: /)
    --ar-path /ar               Arabic lives under /ar (e.g. /ar/book)
                                instead of the `?lang=ar` switch
    --no-throttle               skip the throttled phone runs
    --no-video  --frames n  --out dir
    --chromium-args "<args>"   extra browser arguments

Every run also drives a click, a key press and (on the phone) a tap,
and reads event timing (durationThreshold 16 ms) to report Interaction
to Next Paint: the worst interaction and the 75th percentile. `<16`
means nothing passed the 16 ms threshold. Each page and language also
gets a throttled phone run (CPU slowed 4 times, 1.6 Mbps down, 150 ms
round trip, 390 by 844); the sheet shows its LCP, CLS and INP beside
the unthrottled numbers. Run ids carry the page: `phone-ar-book`,
`phone-ar-book-throttled`. `pack.json` has `runs` and `throttled`.

No request leaves the machine: every non-local address is aborted.
Browser arguments: `--chromium-args "<args>"` (or the environment
variable `SITE_JUDGE_CHROMIUM_ARGS`) is added to the browser launch,
after the defaults. A WebGPU build can be judged without a wrapper:

    --chromium-args "--enable-unsafe-webgpu --enable-features=Vulkan
      --use-vulkan=swiftshader --use-angle=vulkan
      --enable-unsafe-swiftshader"

WebGPU bytes are the sizes asked of `createBuffer` and `createTexture`
(texture size is width, height, layers and an approximate bytes per
pixel, with mip levels added); the sheet shows them beside the WebGL
upload size, with the buffer and texture counts under the 3D heading.

WebGL size is the bytes the page uploads (buffers, textures), an
estimate, not driver memory. Frame rate under software GL is lower than
on a phone: read it as a comparison between builds.

## Keyboard walk (`a11y`)

An automated accessibility walk, in place of a person using a screen
reader. It does a main task by keyboard alone (Tab, Shift+Tab, Enter,
Space, arrows, Escape) and reads the accessibility tree at each stop.

    pnpm --filter ./packages/site-judge judge a11y <build-dir|local-url> \
      --task task.json [--json] [--out report.json]

`task.json` is a list of steps: `{"go": "/book"}`,
`{"activate": "Send request"}` (Tab to the control with that name, then
Enter, or Space for a checkbox, radio or switch; `key` overrides),
`{"fill": "Full name", "value": "Amal"}`, `{"press": "Escape"}` and
`{"expect": "Request sent"}`. From code: `a11yWalk({ dir, task })`.

Every check gives PASS or FAIL with the element. On each page reached:
role and name of every control (from the accessibility tree), visible
focus (measured: an outline, shadow, decoration or a colour change of
contrast 1.2 or more between focused and not), Tab order (page order,
no positive tabindex, no jump back up), Shift+Tab retracing it, every
control reached, no focus trap, images with a text alternative, form
fields with a label, headings in order with an h1, `lang` set. Under
reduced motion: no endless animation or autoplay video. The task itself
must complete (`task-complete`). Exit code 1 when any check fails.

Sizes and languages: `--phone` walks at 390 by 844 with touch,
`--ar` in Arabic (Arabic locale and accept-language; the fixture page
is `dir=rtl`), `--all` does desktop and phone in English and Arabic
(four runs, ids `desktop-en`, `phone-en`, `desktop-ar`, `phone-ar`;
`--ar-task file` gives the Arabic steps, since control names differ).
In a right-to-left row focus must run right to left (`tab-order`), and
`{"press": "ArrowLeft"}` is how a radio group is stepped there. A radio
group counts as one Tab stop. From code: `a11yWalk({ phone, locale })`
and `a11yAll`.

Transitions are switched off in the walk so focus styles are read at
rest. Only addresses on this machine are reachable.

## Generic look and eight widths

    site-judge slop <build-dir|local-url> [--out dir] [--pages / /x]
      [--ar-path /ar] [--no-widths] [--json]

`judge` runs these too (pass `slop: false` to skip). Two checks on
every page and language:

- **Slop checks**: ten deterministic tells of the generic AI look,
  scored from 100 (each tell takes off its cost) and each naming what
  it saw: default font stacks, blue-to-purple gradients, gradient
  text, a centred-everything first screen, three-card icon grids,
  glass panels, emoji bullets, coloured side stripes, a pill badge
  above the headline and wide purple glows. Rules are written from
  the public list in pbakaus/impeccable (Apache-2.0), method only, in
  our own words; no rule text is copied, so no NOTICE is needed.
- **Eight widths**: 320, 375, 414, 768, 1024, 1280, 1440 and 1920 px,
  each rendered and shot; flags sideways scroll (with the elements
  that stick out) and text cut off by a box that hides overflow.

The sheet gains "Generic look" and "Eight widths" sections; `pack.json`
gains `slop` and `widths`. A tell is a prompt for the reviewer, not a
verdict: a centred hero can be right for a reason.
