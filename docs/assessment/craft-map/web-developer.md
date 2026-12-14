# Craft map: Web Developer

Unit M3, brief u-craft-map (4gt, 4gw). Built from the profession, then compared
with the pack. Pack: skills/web-developer, plus the shared packs its
agents/web-developer/agent.md lists. No pack file is changed.

## Sources the tree is built from

W3C and MDN web docs table of contents; Google web.dev learn courses and Core
Web Vitals documentation; Three.js manual and examples, React Three Fiber and
drei documentation, GSAP and Lenis documentation; Shopify, WordPress and Webflow
developer certification outlines; Awwwards, FWA and CSS Design Awards jury
criteria; Baymard and NN/g UX syllabi; senior creative developer job
descriptions.

## Counts

- Topics: 81
- Held: 81
- Thin: 0
- Missing: 0

Held means a dedicated file with decision rules; thin means a file or paragraph
exists but not to the 4gt bar (every setting, advanced methods, traps, a
decision rule); missing means nothing found by search and by reading the file
list. Judged from the file lists, the opening sections of the files and targeted
searches, not from every line.

## The tree

### Foundations
**HTML and CSS**
- Semantic HTML, forms and document structure: held
  (frameworks/html-css-foundations.md)
- Modern CSS (container queries, subgrid, @layer, :has, logical properties):
  held (library/f4/modern-css.md)
- Responsive layout, breakpoints and the eight widths: held
  (playbooks/eight-widths.md, frameworks/responsive-layout.md)
- Typography, variable fonts and font loading: held
  (library/m13/fluid-type-and-fonts.md, library/rich/fonts-arabic-english.md)
- Colour (OKLCH, tokens, modes): held (frameworks/colour-tokens-oklch.md,
  colour-modes-and-status.md)
- Design tokens and design systems: held
  (frameworks/design-system-and-tokens.md, token-governance.md)
**JavaScript**
- JavaScript and TypeScript language craft: held
  (library/m13/js-modules-and-client-data.md,
  library/f4/typescript-for-sites.md)
- Frameworks: React, Next.js, Astro, Svelte, Vue: held
  (library/f4/react-and-nextjs.md, astro-and-svelte.md). Vue absent
- State, data fetching and caching: held
  (library/m13/js-modules-and-client-data.md, library/f4/react-and-nextjs.md)
- Build tools, bundlers and package management: held
  (library/f4/build-tools.md)
- Testing (unit, component, end-to-end): held (library/f4/testing-and-ci.md)
- Version control, branching and CI/CD: held
  (library/f4/testing-and-ci.md, frameworks/delivery-pipeline-policy.md)
- Docker, environments and secrets: held (library/j10/secrets-and-config.md)

### Experience
**Interaction**
- Motion principles and UI animation: held (frameworks/motion-design.md,
  open-motion-stack.md)
- GSAP (ScrollTrigger, timelines, SplitText): held (library/w2/gsap-core.md,
  library/w2/gsap-plugins.md, library/w2/open-twins.md)
- Smooth scroll (Lenis) and scroll choreography: held
  (library/w2/smooth-scroll.md, library/w2/scroll-recipes.md)
- CSS scroll-driven animation and view transitions: held
  (library/w2/css-scroll-vt.md, library/w2/page-transitions.md)
- Rive and Lottie (state machines, weight): held (library/w2/rive-lottie.md)
- Micro-interactions, hover and cursor craft: held (library/w2/cursor-micro.md,
  library/w2/timing-easing.md)
- Text, kinetic type and split-text effects: held
  (library/w2/type-and-arabic.md)
- Video-led pages and background video: held (frameworks/video-led-pages.md)
**3D**
- Three.js core (scene, camera, renderer, loop): held
  (library/w1/3d-three-core.md)
- React Three Fiber and drei: held (library/w1/3d-r3f-patterns.md)
- Shaders (GLSL, WGSL, node materials): held (library/w1/3d-shaders-glsl-tsl.md)
- WebGPU and compute: held (library/w1/3d-shaders-glsl-tsl.md,
  library/w1/3d-engine-choice.md)
- Lighting, materials, environment maps and baked light: held
  (library/w1/3d-three-core.md, library/w1/3d-gltf-pipeline.md)
- Post-processing and particles: held (library/w1/3d-post-and-budgets.md)
- glTF, Draco, KTX2, Meshopt, asset pipeline from Blender: held
  (frameworks/3d-asset-rules.md)
- Product and workshop configurators: held (library/w1/3d-configurator-site.md)
- Physics, interaction and picking: held (library/m13/physics-on-the-web.md,
  library/w1/3d-camera-and-picking.md)
- AR and model-viewer (USDZ, WebXR): held (library/m13/ar-and-model-viewer.md)
- Scene fallbacks, reduced motion and low-end devices: held
  (frameworks/scene-fallbacks-and-rtl.md, 3d-asset-rules.md)
- Device grading and adaptive quality: held (library/w1/3d-post-and-budgets.md,
  library/w1/3d-three-core.md)
- Spline, Unicorn Studio and no-code 3D: held (library/w1/3d-engine-choice.md,
  library/m13/technique-choice.md; Unicorn Studio licence not read)
- Audio and sound on the web: held (library/m13/web-audio.md)
**Teardown**
- Award-site teardowns and page patterns: held (frameworks/award-teardown-a.md,
  b, c, page-patterns-from-teardown.md)
- Awwwards, FWA and CSS Design Awards jury criteria: held
  (library/j10/award-jury-model.md); live criteria read on the day

### Design
**UX**
- Information architecture and UX architecture: held
  (playbooks/ux-architecture.md)
- User research and usability testing: held
  (playbooks/user-research-and-usability.md)
- Design review and presenting decisions: held (checklists/design-review.md,
  playbooks/present-design-decisions.md)
- Conversion-led page design: held (frameworks/cro-page-design.md)
- UX writing and content: held (frameworks/ux-writing-and-content.md)
- Accessibility WCAG 2.2 AA: held (frameworks/accessibility-aa.md,
  accessible-design.md)
- Accessibility testing with assistive tech: held
  (library/j10/screen-reader-tests.md)
- Hero-first and brand-led design: held (playbooks/hero-first.md,
  frameworks/brand-and-art-direction.md)
- Design to dev hand-off and Figma Dev Mode: held
  (playbooks/design-to-dev-handoff.md)
- AI-assisted design and its limits: held (frameworks/ai-assisted-design.md,
  auto-fix-limits.md)

### Platforms
**CMS**
- WordPress build, themes, plugins and security: held
  (playbooks/wordpress-build-maintain.md)
- WordPress theme and block development in code: held
  (library/f4/wordpress-theme-code.md)
- Shopify store set-up: held (playbooks/shopify-store-setup.md)
- Shopify themes, Liquid and Hydrogen: held
  (library/f4/shopify-liquid-hydrogen.md)
- WooCommerce set-up: held (playbooks/woocommerce-setup.md)
- Webflow, Framer and no-code builds: held (playbooks/no-code-and-cms-builds.md,
  site-builders.md)
- Headless CMS (Sanity, Strapi, Payload): held
  (library/f4/headless-cms-modelling.md)
**Backend**
- APIs, webhooks and integrations: held (library/f4/api-and-webhooks.md,
  playbooks/integrations.md, integrations-more.md)
- Databases and server code (Node, serverless, Supabase): held
  (library/f4/serverless-and-databases.md)
- Authentication and user accounts: held (library/f4/auth.md)
- Payments in the UAE (Telr, Network, Stripe, Tabby, Tamara): held
  (frameworks/gulf-commerce.md, playbooks/integrations-more.md)
- Forms, CRM and WhatsApp: held (playbooks/forms-crm-whatsapp.md,
  frameworks/form-spam-controls.md)
- Email templates and transactional mail: held
  (library/f4/email-templates.md)
- AI features on sites (chat, search, assistants): held
  (library/f4/ai-features.md)
- PWA, service workers and offline: held (library/f4/pwa-and-offline.md)

### Quality
**Performance**
- Core Web Vitals including INP: held (playbooks/core-web-vitals.md,
  frameworks/performance-budget.md)
- Image, video and font optimisation: held (frameworks/media-and-fonts.md)
- Edge, CDN and caching (Cloudflare): held (library/j10/edge-caching.md)
- Third-party script control: held
  (playbooks/vendor-control-slow-interaction.md)
**Security**
- Web security basics, CSP and headers: held
  (library/j10/csp-and-hardening.md, frameworks/security-basics.md)
- Domains, DNS and hosting: held (playbooks/domains-dns-hosting.md,
  host-and-domain-setup.md)
- Consent, privacy and data layer: held (frameworks/consent-and-data-layer.md,
  consent-and-trust-design.md)
**Operations**
- Monitor and maintain, staging and rollback: held
  (playbooks/monitor-and-maintain.md, frameworks/staging-and-rollback.md)
- Migration and cut-over: held (playbooks/site-migration-cutover.md)
- Pre-launch QA and handover: held (playbooks/pre-launch-qa.md,
  handover-notes.md)
- Scope and estimate: held (playbooks/scope-and-estimate.md)
**Search**
- Technical SEO, structured data, redirects: held
  (frameworks/structured-data-redirects.md, playbooks/technical-seo-changes.md)
- Prerender, passkeys and rendering choices: held
  (frameworks/prerender-and-passkeys.md)
- Bilingual and RTL builds: held (playbooks/bilingual-rtl-pages.md)
- Tracking implementation (GTM, GA4, server-side): held
  (playbooks/tracking-implementation.md)
**UAE**
- UAE law on websites (disclosures, cookies, licence): held (uae.md, compliance
  pack)

### Choosing
**Choosing the approach**
- Choosing the build path (code, CMS, no-code, headless): held
  (frameworks/build-choice.md, playbooks/site-builders.md)
- Choosing whether a live 3D scene or motion is justified: held
  (frameworks/open-motion-stack.md, scene-craft-techniques.md)
- Choosing the 3D or motion technique for a brief (WebGL, video, Rive, CSS):
  held (library/m13/technique-choice.md)
## Tools a top practitioner uses

Usable: yes means open-source, free, or already in LEDGER.md; owner means paid,
needs the owner. Depth: whether the pack teaches it to vendor-documentation
depth.

- Three.js, React Three Fiber, drei. Usable: yes. Depth: held. MIT open source
- GSAP (core and plugins free). Usable: yes. Depth: held. Free for commercial
  use since 2025
- Lenis, Theatre.js, Motion. Usable: yes. Depth: held. Open source
- Rive, dotLottie. Usable: yes. Depth: held. Free tiers and runtimes
- Blender glTF export. Usable: yes. Depth: held. Open source; Blender pack
  separate
- Figma and Dev Mode. Usable: yes. Depth: held. Free tier; Dev Mode paid
- Next.js, Astro, Vite. Usable: yes. Depth: held. Open source
- Playwright. Usable: yes. Depth: held. Open source
- WordPress, WooCommerce. Usable: yes. Depth: held. Open source
- Shopify and Liquid. Usable: owner. Depth: held. Paid platform
- Webflow, Framer. Usable: owner. Depth: held. Paid
- Cloudflare (free tier). Usable: yes. Depth: held. Free tier
- GitHub Actions. Usable: yes. Depth: held. Free tier
- Spline, Unicorn Studio. Usable: held (library/w1/3d-engine-choice.md,
  library/m13/technique-choice.md; Unicorn Studio licence not read)
- Lighthouse, PageSpeed, WebPageTest, axe. Usable: yes. Depth: held. Free
## Ranked units (thin and missing, by UAE client need)

1. Creative 3D and shaders: Three.js API depth, R3F, shaders, WebGPU, lighting,
post-processing, device grading, physics, audio. Topics: 11. Files it would add:
web-library/three-core-api.md, r3f-state-and-performance.md, shader-cookbook.md,
webgpu-tsl.md, lighting-and-baking.md, adaptive-quality.md,
physics-and-picking.md, web-audio.md

2. Configurators and AR: architecture, price and order hand-off, model-viewer,
USDZ, WebXR, Spline. Topics: 5. Files it would add:
frameworks/configurator-architecture.md, ar-and-model-viewer.md, no-code-3d.md

3. Motion libraries to API depth: GSAP, Lenis, scroll-driven CSS, view
transitions, Rive, micro-interaction specs, kinetic type. Topics: 8. Files it
would add: web-library/gsap-reference.md, lenis-reference.md,
scroll-driven-css.md, view-transitions.md, rive-state-machines.md,
interaction-specs.md

4. Modern front-end engineering: modern CSS, TypeScript, frameworks, state,
build tools, testing, CI/CD. Topics: 10. Files it would add:
frameworks/modern-css.md, typescript-for-sites.md, react-and-nextjs.md,
astro-and-svelte.md, build-tools.md, testing-and-ci.md

5. Back end and platforms: Liquid and Hydrogen, WordPress theme code, headless
CMS modelling, APIs, databases, auth, email, AI features, PWA. Topics: 10. Files
it would add: frameworks/shopify-liquid-hydrogen.md, wordpress-theme-code.md,
headless-cms-modelling.md, api-and-webhooks.md, serverless-and-databases.md,
auth.md, email-templates.md, ai-features.md

6. Quality depth: CSP and security hardening, edge caching, assistive-tech test
scripts, Docker and secrets, award jury criteria. Topics: 6. Files it would add:
frameworks/csp-and-hardening.md, edge-caching.md, screen-reader-tests.md,
environments-and-secrets.md, award-jury-model.md
