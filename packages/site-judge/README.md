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
