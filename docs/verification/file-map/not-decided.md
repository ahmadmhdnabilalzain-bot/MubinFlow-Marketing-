# Not decided

## Stays

114 files stay: source a loader may reach, with no proof that nothing does,
and the notes of packages that stay.

- apps/web: 8 source, 2 notes
- packages/arabic-check: 1 source
- packages/asset-pipe: 1 source
- packages/brand-kit: 3 source
- packages/cursor-library: 2 source
- packages/domain-connect: 4 source
- packages/marketing: 1 source
- packages/media-gen: 3 source
- packages/mockup-studio: 2 source
- packages/site-deploy: 11 source
- packages/site-runtime: 43 source
- packages/studio: 13 source
- packages/ui-library: 20 source

## 1 to decide

Code and pages run by hand, and libraries only a checker looks at. No
starting point runs them. Question for each: delete it, or name what runs
it? Each stays until answered.

- apps/web/lab/gaps/U01/signed-in.png
  named by tools/file-map-deletion.mjs

## Ruled gone, but still needed

- apps/web/scripts/add-figures.ts
  by apps/web/tests/e2e/figures.test.ts
- apps/web/scripts/add-pieces.ts
  by apps/web/tests/e2e/arabic-screens.test.ts
- apps/web/scripts/add-plan-chat.ts
  by apps/web/tests/demo-seed.test.ts
- apps/web/scripts/add-search-order.ts
  by apps/web/tests/e2e/search.test.ts
- apps/web/scripts/make-demo-run.ts
  by apps/web/package.json
- apps/web/scripts/set-study-fee.ts
  by apps/web/tests/e2e/signup-fee.test.ts
- packages/brand-kit/scripts/mockups-proof.ts
  by tools/model-ids.test.mjs
- packages/brand-kit/scripts/proof.ts
  by packages/brand-kit/package.json
- packages/business-kit/scripts/proof.ts
  by packages/business-kit/package.json
- packages/cloth-layer/live/bundle.ts
  by packages/cloth-layer/tests/browser.test.ts
- packages/cloth-layer/live/run.ts
  by packages/cloth-layer/package.json
- packages/cursor-library/live/bundle.ts
  by packages/cursor-library/tests/browser.test.ts
- packages/cursor-library/live/catalogue.ts
  by packages/cursor-library/package.json
- packages/cursor-library/live/run.ts
  by packages/cursor-library/package.json
- packages/depth-relight/live/bundle.ts
  by packages/depth-relight/tests/browser.test.ts
- packages/depth-relight/live/run.ts
  by packages/depth-relight/package.json
- packages/embed-targets/live/bundle.ts
  by packages/embed-targets/tests/browser.test.ts
- packages/embed-targets/live/run.ts
  by packages/embed-targets/package.json
- packages/env-scenes/live/bundle.ts
  by packages/env-scenes/tests/helpers.ts
- packages/env-scenes/live/run.ts
  by packages/env-scenes/package.json
- packages/fx-blur-lens/live/bundle.ts
  by packages/fx-blur-lens/tests/harness.ts
- packages/fx-blur-lens/live/page.ts
  by packages/fx-blur-lens/tests/harness.ts
- packages/fx-blur-lens/live/run.ts
  by packages/fx-blur-lens/package.json
- packages/fx-distort/live/bundle.ts
  by packages/fx-distort/tests/browser.test.ts
- packages/fx-distort/live/run.ts
  by packages/fx-distort/package.json
- packages/host-prod/scripts/commerce-live.ts
  by packages/host-prod/README.md
- packages/host-prod/scripts/w-f2-run.ts
  by docs/deploy/runner.md
- packages/image-effects/live/beat.mjs
  by packages/image-effects/tests/round2-temp.test.ts
- packages/image-effects/live/rows.mjs
  by tools/verdict-void.test.mjs
- packages/image-effects/live/sources.mjs
  by packages/image-effects/tests/round2-spend.test.ts
- packages/image-effects/scripts/gen-looks.mjs
  by packages/image-effects/package.json
- packages/layer-stack/live/bundle.ts
  by packages/layer-stack/tests/browser.test.ts
- packages/layer-stack/live/run.ts
  by packages/layer-stack/package.json
- packages/library-mcp/scripts/live-run.ts
  by packages/library-mcp/package.json
- packages/logo-library/live/packs.ts
  by packages/logo-library/README.md
- packages/logo-library/live/sheet.ts
  by packages/logo-library/package.json
- packages/lottie-kit/live/run.ts
  by packages/lottie-kit/package.json
- packages/mockup-screen/live/bundle.ts
  by packages/mockup-screen/tests/browser.test.ts
- packages/mockup-screen/live/driver.ts
  by packages/mockup-screen/README.md
- packages/mockup-screen/live/page.ts
  by packages/mockup-screen/README.md
- packages/mockup-screen/live/run.ts
  by packages/mockup-screen/package.json
- packages/mockup-studio/live/bundle.ts
  by packages/mockup-studio/tests/browser.test.ts
- packages/mockup-studio/live/page.ts
  by packages/mockup-studio/README.md
- packages/mockup-studio/live/run.ts
  by packages/mockup-studio/package.json
- packages/page-templates/live/browser.ts
  by packages/page-templates/tests/browser.test.ts
- packages/page-templates/live/run.ts
  by packages/page-templates/package.json
- packages/page-templates/live/site-blocks.ts
  by packages/page-templates/package.json
- packages/particle-form/live/bundle.ts
  by packages/particle-form/tests/browser.test.ts
- packages/particle-form/live/run.ts
  by packages/particle-form/package.json
- packages/queue/scripts/load-proof.ts
  by packages/queue/package.json
- packages/runner/scripts/probe.ts
  by packages/runner/package.json
- packages/runner/scripts/proof.ts
  by packages/runner/package.json
- packages/scene-events/live/bundle.ts
  by packages/scene-events/tests/audit-finish-scene.test.ts
- packages/scene-events/live/run.ts
  by packages/scene-events/package.json
- packages/scene-sequence/live/run.ts
  by packages/scene-sequence/package.json
- packages/scroll-kit/live/baseline.ts
  by packages/scroll-kit/tests/review-address-bar-baseline.test.ts
- packages/sdf-solids/live/bundle.ts
  by packages/sdf-solids/tests/helpers.ts
- packages/sdf-solids/live/run.ts
  by packages/sdf-solids/package.json
- packages/shader-author/live/run.ts
  by packages/shader-author/package.json
- packages/shader-extra/live/bundle.ts
  by packages/shader-extra/tests/browser.test.ts
- packages/shader-extra/live/run.ts
  by packages/shader-extra/package.json
- packages/shader-library/live/build-editor.ts
  by packages/shader-library/package.json
- packages/shader-library/live/bundle.ts
  by packages/shader-library/tests/browser.test.ts
- packages/shader-library/live/catalogue.ts
  by packages/shader-library/package.json
- packages/shader-library/live/classify.ts
  by packages/shader-library/tests/looks.test.ts
- packages/shader-library/live/gen-looks.ts
  by packages/shader-library/package.json
- packages/shader-library/live/looks-video.ts
  by packages/shader-library/package.json
- packages/shader-library/live/run.ts
  by packages/shader-library/package.json
- packages/shader-library/live/shader-frames.ts
  by packages/shader-library/tests/film-sizes.test.ts
- packages/shader-library/live/sources.ts
  by packages/shader-library/tests/looks.test.ts
- packages/shader-library/live/update-catalogue.ts
  by tools/verdict-void.test.mjs
- packages/site-blog/scripts/proof.ts
  by packages/site-blog/README.md
- packages/site-deploy/proof/site-worker.mjs
  by packages/site-deploy/tests/cloudflare-site.test.ts
- packages/site-look/scripts/proof.ts
  by packages/site-look/package.json
- packages/site-runtime/scripts/build-demo.ts
  by packages/site-runtime/package.json
- packages/site-runtime/scripts/build-shader-demo.ts
  by packages/site-runtime/package.json
- packages/site-runtime/scripts/gallery-fx-site.ts
  by packages/site-runtime/src/fx/gallery-fx/gallery-fx.browser.test.ts
- packages/site-shop/scripts/live-run.ts
  by packages/site-shop/README.md
- packages/text-presets/scripts/prove.ts
  by packages/text-presets/package.json
- packages/ui-library/scripts/capture.ts
  by packages/ui-library/README.md
- packages/ui-library/scripts/gallery.mts
  by packages/ui-library/package.json
- packages/ui-library/scripts/shoot-family.ts
  by packages/ui-library/tests/cuts.test.ts
- packages/ui-micro/scripts/audit.ts
  by packages/ui-micro/tests/browser.test.ts
- packages/ui-micro/scripts/gallery.mts
  by packages/ui-micro/package.json
- packages/ui-micro/scripts/harness.ts
  by packages/ui-micro/tests/browser.test.ts
- packages/ui-micro/scripts/proof.ts
  by packages/ui-micro/package.json
- packages/ui-motion/live/browser.ts
  by packages/ui-motion/tests/browser.test.ts
- packages/ui-motion/live/run.ts
  by packages/ui-motion/package.json
- packages/vector-kit/scripts/fetch-fonts.ts
  by packages/vector-kit/package.json
- packages/viewer-frames/scripts/proof.ts
  by packages/viewer-frames/package.json
