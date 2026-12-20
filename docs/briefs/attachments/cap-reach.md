# Capability reach (4vy): built is not done until an order can use it

Finding, 20 December 22:58 (lead, read of the code):

- The website order maker (tools/lib/website-build-maker.mjs) answers
  with ONE static HTML file: "no script", "no external request".
  It imports no package. So no site-runtime block, shader, effect or
  web-a package can reach a client's site from an order.
- The social order (tools/lib/social-order-seams.mjs) makes one still
  picture a piece, a reel included. No studio family, video-tools or
  media-studio route is on that path.
- Studio families reach only the runner film-editor document path, by
  `media_render` and the generated skills/studio-catalogue pack.
- site_workspace installs public npm packages only (its allowlist
  holds no workspace package).

So the rival gaps are built as code but not yet reachable. The owner's
bar (4vy) is "no single design ... they can do and we can't": a
capability counts only when an order can produce it. Rows close with
a reach proof, not a unit's own proof.

## Decisions (lead, technical)

1. The model never writes script (the safety reason for the ban
   stands). It places block mounts by catalogue id with JSON props;
   our own assembler validates them and bundles the vetted runtime
   from our packages (local, no CDN), with a no-script fallback in the
   page underneath every mount.
2. One generated catalogue a medium: `org/web-blocks.json` (and the
   pack skills/web-blocks/) for the web; the studio catalogue for
   video. Each entry: id, what it does, props schema, size budget,
   reduced-motion behaviour, RTL support, fallback.
3. Reels and stories in a social order become video: motion graphics
   through the studio (families, composition route); generated video
   through media-gen behind the spend limits, paid proof run by the
   lead.
4. The catalogues enter each service's pool segment through the
   single knowledge lane (4uv), so maker, reviewer and judge read the
   same list (4vc) and the cached prefix stays stable (4vb).

## Units, in order

- R1 w-reach-web-catalogue (needs web-b merged): cm-b-wire exports,
  a descriptor per block and web-a package, generator, catalogue,
  check.
- R3 w-reach-social-video (needs FIX-STUDIO-FAMILIES-N): reel and
  story kinds render video in the social order.
- R2 w-reach-web-assemble (needs R1): block mounts in the website
  maker, assembler, budget gate, a live order.
- R4 w-reach-pool (needs R1, R3): catalogues in the service pools
  through ingest; door and cache proof.
- R6 w-rows-reach (needs R2, R3, R4): close the capability rows whose
  technique an order produced.
