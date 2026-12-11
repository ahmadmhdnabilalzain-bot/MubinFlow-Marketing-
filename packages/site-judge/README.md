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

No request leaves the machine: every non-local address is aborted.
WebGL size is the bytes the page uploads (buffers, textures), an
estimate, not driver memory. Frame rate under software GL is lower than
on a phone: read it as a comparison between builds.
