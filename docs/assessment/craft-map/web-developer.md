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
- Held: 40
- Thin: 29
- Missing: 12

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
  thin (frameworks/responsive-layout.md, html-css-foundations.md). Container
  queries named once; subgrid, cascade layers, :has, nesting, anchor positioning
  absent
- Responsive layout, breakpoints and the eight widths: held
  (playbooks/eight-widths.md, frameworks/responsive-layout.md)
- Typography, variable fonts and font loading: thin
  (frameworks/media-and-fonts.md). No fluid type scale, font-display and
  subsetting method in code
- Colour (OKLCH, tokens, modes): held (frameworks/colour-tokens-oklch.md,
  colour-modes-and-status.md)
- Design tokens and design systems: held
  (frameworks/design-system-and-tokens.md, token-governance.md)
**JavaScript**
- JavaScript and TypeScript language craft: missing. Not taught: modules, async,
  types, tooling
- Frameworks: React, Next.js, Astro, Svelte, Vue: thin
  (frameworks/build-choice.md, headless-and-spa.md). Choice rules only; no
  component, routing, data-loading or hydration teaching; Svelte and Vue absent
- State, data fetching and caching: missing. Not taught
- Build tools, bundlers and package management: missing. Not taught (Vite,
  esbuild, npm hygiene)
- Testing (unit, component, end-to-end): thin
  (playbooks/automated-ux-checks.md). Playwright named; no test design, visual
  regression or CI wiring
- Version control, branching and CI/CD: thin
  (frameworks/delivery-pipeline-policy.md, staging-and-rollback.md). Policy
  held; no GitHub Actions or preview-deploy recipes
- Docker, environments and secrets: missing. Not taught

### Experience
**Interaction**
- Motion principles and UI animation: held (frameworks/motion-design.md,
  open-motion-stack.md)
- GSAP (ScrollTrigger, timelines, SplitText): thin
  (web-library/open-motion-scroll.md, frameworks/gsap-to-open-map.md). Catalogue
  of open equivalents; no GSAP API reference, plugin settings or trap list
- Smooth scroll (Lenis) and scroll choreography: thin
  (web-library/open-motion-scroll.md, frameworks/scroll-and-frame-budgets.md).
  Budgets held; no Lenis settings, anchor, nested-scroll and iOS traps
- CSS scroll-driven animation and view transitions: thin
  (web-library/open-motion-platform.md). Listed; no worked patterns, fallbacks
  or browser matrix
- Rive and Lottie (state machines, weight): thin (frameworks/motion-design.md).
  Lottie weight held; Rive state machines and runtime not taught
- Micro-interactions, hover and cursor craft: thin
  (web-library/open-motion-hover.md). Catalogue; no spec of timing and easing
  per interaction
- Text, kinetic type and split-text effects: thin
  (web-library/open-motion-type.md). Catalogue only
- Video-led pages and background video: held (frameworks/video-led-pages.md)
**3D**
- Three.js core (scene, camera, renderer, loop): thin
  (web-library/open-3d-threejs*.md, frameworks/scene-craft-techniques.md). Repo
  catalogue and techniques; no API-level teaching of loop, resize, colour
  management, disposal
- React Three Fiber and drei: thin (web-library/open-3d-drei*.md). Component
  catalogue; no state, suspense, frameloop or performance-regress teaching
- Shaders (GLSL, WGSL, node materials): thin
  (web-library/open-3d-transitions*.md). Examples listed; no shader method or
  common-effects cookbook
- WebGPU and compute: thin (web-library/open-3d-sites.md). Mentioned; no WebGPU
  renderer, TSL or fallback plan
- Lighting, materials, environment maps and baked light: thin
  (frameworks/scene-craft-techniques.md). No PBR, HDRI, shadow or bake workflow
  from Blender
- Post-processing and particles: thin (web-library/open-3d-threejs-2.md).
  Libraries listed; no cost model
- glTF, Draco, KTX2, Meshopt, asset pipeline from Blender: held
  (frameworks/3d-asset-rules.md)
- Product and workshop configurators: thin (web-library/open-3d-drei-2.md).
  Examples only; no configurator architecture (state, variants, price, order
  hand-off)
- Physics, interaction and picking: thin (web-library/open-3d-threejs-4.md).
  Rapier named; no method
- AR and model-viewer (USDZ, WebXR): missing. Not taught
- Scene fallbacks, reduced motion and low-end devices: held
  (frameworks/scene-fallbacks-and-rtl.md, 3d-asset-rules.md)
- Device grading and adaptive quality: thin (web-library/open-3d-libs.md).
  Library named; no tiering rules
- Spline, Unicorn Studio and no-code 3D: thin (frameworks/award-teardown-c.md).
  Mentioned in teardown only
- Audio and sound on the web: thin (frameworks/scene-craft-techniques.md). One
  line; no Web Audio method or autoplay rules
**Teardown**
- Award-site teardowns and page patterns: held (frameworks/award-teardown-a.md,
  b, c, page-patterns-from-teardown.md)
- Awwwards, FWA and CSS Design Awards jury criteria: thin
  (frameworks/award-techniques.md). Techniques held; no jury score model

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
- Accessibility testing with assistive tech: thin (tools.md). Tool list; no
  screen-reader test scripts (VoiceOver, NVDA)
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
- WordPress theme and block development in code: missing. No PHP, block editor
  or theme.json depth
- Shopify store set-up: held (playbooks/shopify-store-setup.md)
- Shopify themes, Liquid and Hydrogen: missing. Not taught
- WooCommerce set-up: held (playbooks/woocommerce-setup.md)
- Webflow, Framer and no-code builds: held (playbooks/no-code-and-cms-builds.md,
  site-builders.md)
- Headless CMS (Sanity, Strapi, Payload): thin (frameworks/headless-and-spa.md).
  Concept; no content modelling or preview set-up
**Backend**
- APIs, webhooks and integrations: thin (playbooks/integrations.md,
  integrations-more.md). Integration list; no API design or webhook reliability
- Databases and server code (Node, serverless, Supabase): missing. Not taught
- Authentication and user accounts: missing. Not taught
- Payments in the UAE (Telr, Network, Stripe, Tabby, Tamara): held
  (frameworks/gulf-commerce.md, playbooks/integrations-more.md)
- Forms, CRM and WhatsApp: held (playbooks/forms-crm-whatsapp.md,
  frameworks/form-spam-controls.md)
- Email templates and transactional mail: missing. No MJML, rendering or
  deliverability set-up
- AI features on sites (chat, search, assistants): missing. Not taught
- PWA, service workers and offline: missing. Not taught

### Quality
**Performance**
- Core Web Vitals including INP: held (playbooks/core-web-vitals.md,
  frameworks/performance-budget.md)
- Image, video and font optimisation: held (frameworks/media-and-fonts.md)
- Edge, CDN and caching (Cloudflare): thin
  (frameworks/server-side-and-dedup.md). No cache rules, headers or edge
  function recipes
- Third-party script control: held
  (playbooks/vendor-control-slow-interaction.md)
**Security**
- Web security basics, CSP and headers: thin (frameworks/security-basics.md).
  Basics; no CSP build, SRI, rate limits or dependency audit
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
  thin (frameworks/gsap-to-open-map.md, motion-design.md). Maps libraries; no
  brief-to-technique decision table with misfits
## Tools a top practitioner uses

Usable: yes means open-source, free, or already in LEDGER.md; owner means paid,
needs the owner. Depth: whether the pack teaches it to vendor-documentation
depth.

- Three.js, React Three Fiber, drei. Usable: yes. Depth: thin. MIT open source
- GSAP (core and plugins free). Usable: yes. Depth: thin. Free for commercial
  use since 2025
- Lenis, Theatre.js, Motion. Usable: yes. Depth: thin. Open source
- Rive, dotLottie. Usable: yes. Depth: thin. Free tiers and runtimes
- Blender glTF export. Usable: yes. Depth: thin. Open source; Blender pack
  separate
- Figma and Dev Mode. Usable: yes. Depth: held. Free tier; Dev Mode paid
- Next.js, Astro, Vite. Usable: yes. Depth: thin. Open source
- Playwright. Usable: yes. Depth: thin. Open source
- WordPress, WooCommerce. Usable: yes. Depth: held. Open source
- Shopify and Liquid. Usable: owner. Depth: thin. Paid platform
- Webflow, Framer. Usable: owner. Depth: held. Paid
- Cloudflare (free tier). Usable: yes. Depth: thin. Free tier
- GitHub Actions. Usable: yes. Depth: missing. Free tier
- Spline, Unicorn Studio. Usable: owner. Depth: thin. Paid tiers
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
