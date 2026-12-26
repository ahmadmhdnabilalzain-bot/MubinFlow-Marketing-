> A record of the owner's filed papers, kept as filed; it is not direction.
> Replaced by org/org.json, org/services.json and LEDGER 5de and 5di.

# HorizonX Benchmark & Website Designer Agent Blueprint

**Research date:** 17 December 2026  
**Benchmark:** [HorizonX](https://horizonx.so/)  
**Purpose:** Define what to build in a website designer agent to reach and surpass the publicly documented capabilities of HorizonX.

---

## 1. Executive assessment

HorizonX is best understood as a premium UI, design-asset and code library with interactive browser editors and an MCP interface for AI coding agents. It is not primarily a fully autonomous website agency that takes a business brief and independently delivers a complete, researched, tested and deployed website.

Its strongest idea is that an AI coding agent should not invent every interface element from a blank page. It should be able to find a well-designed starting point, inspect its implementation and configuration, adapt it to a project's visual language, and integrate it into the actual codebase.

Adopt that principle, but build a broader product:

> **A senior-level AI website design and engineering team that can understand a business, research its audience and market, establish a distinct visual direction, build the full website, integrate its functionality, and prove the result works.**

The competitive opportunity is not to publish more components than HorizonX. It is to combine a curated design system and asset library with end-to-end project ownership, context-aware implementation, and rigorous visual and functional QA.

### Recommended product pillars

1. **Website strategy:** business discovery, audience, positioning, sitemap, conversion goals and content strategy.
2. **Design intelligence:** reference analysis, visual direction, design systems, page architecture and design consistency.
3. **Professional asset library:** full-page templates, sections, components, motion, 3D, textures, mockups and industry-specific patterns.
4. **Live creative editors:** real interactive previews with controls whose approved settings export to production code.
5. **Full-stack website engineering:** project inspection, code generation, integrations, responsive implementation and safe repository editing.
6. **Automated QA:** visual comparison, browser testing, accessibility, SEO, performance, security and functional verification.
7. **Deployment and operations:** preview links, deployment adapters, release reports, monitoring and controlled updates.

---

## 2. HorizonX benchmark findings

### 2.1 Publicly documented services and catalogue

HorizonX publicly presents the following product families:

| Family | What it offers | What your product should learn |
|---|---|---|
| Templates and complete pages | Landing pages, portfolios, SaaS pages, storefronts and dashboards | Store reusable full-page patterns, not just isolated widgets |
| Sections | Hero sections, pricing, feature grids, FAQs, forms and other blocks | Let agents search for a complete section based on purpose |
| Components | Cards, navigation, buttons, inputs, sliders, dialogs and micro-interactions | Components need typed controls, states and integration instructions |
| Design systems | Foundations, tokens, themes, components and written usage rules | Design-system output must be machine-readable and actionable |
| Tools | Interactive components configured in a browser | Preview the real component, not a static screenshot or video |
| Textures | Configurable image and video treatments | Build visual effects that work on customer-supplied media |
| Shaders | Real-time animated colour, light and motion | Offer controllable visual effects with performance safeguards |
| Mockups | 3D device and product scenes, images and videos | Give customers a way to present their actual website in context |
| Cursors and pointer effects | Custom pointer behaviours and interactions | Treat interaction details as reusable assets |
| MCP | AI-agent catalogue search, inspection, export and downloads | Expose typed tools so agents can use the library directly |

HorizonX's public collections include examples such as 68 dashboard designs, 153 Tailwind UI kits, 58 SaaS website templates, 27 3D website designs and multiple motion and industry collections. These are catalogue figures shown by the site, not independent audits of asset quality.

### 2.2 MCP workflow

HorizonX documents nine MCP tools:

| Tool | Documented responsibility |
|---|---|
| `browse_catalogue` | Discover categories, current additions and popular/trending items |
| `search_components` | Search components, textures, mockups, shaders and cursors by natural language and filters |
| `get_component` | Retrieve an item's description, supported formats and configurable settings/ranges |
| `export_component` | Export configured code as HTML, Svelte or React |
| `search_library` | Search templates, UI kits, design systems and media assets |
| `get_library_item` | Inspect format, live demo, package file tree, README, dependencies and config schema |
| `download_library_item` | Download product files into the user's project |
| `get_design_md` | Retrieve a design system as a `DESIGN.md` guide |
| `get_quota` | Check remaining download and export allowance |

The documented interaction pattern is:

1. Search using a description of the component's job.
2. Inspect the best candidates and their parameters.
3. Compare alternatives before committing to one.
4. Select the project framework and desired settings.
5. Export the code.
6. Integrate it into the project while preserving unrelated work.

A particularly good detail is the separation between free discovery/inspection and quota-consuming exports/downloads. Your product should preserve that principle: do not charge or consume credits merely because an agent is comparing options.

### 2.3 Public product implementation examples

The public product pages provide useful examples of the quality bar:

- **Maison Arc Gallery:** documented as a Three.js r186 and vanilla JavaScript modules experience with HTML/CSS, scroll-driven 3D, interactive product panels, a bag counter, phone adaptation, reduced-motion support and a no-WebGL fallback.
- **Plasma Orb:** documented as a real-time WebGL 2 effect with controls for energy, swirl, glow, colour, speed and quality. The page describes HTML, React and Svelte exports.
- **Kurage Dashboard:** a self-contained HTML/CSS/JavaScript dashboard with animated ASCII artwork, command palette, keyboard shortcuts, responsive behaviour, reduced-motion and reduced-transparency handling.

**Important qualification:** Kurage's public page explicitly describes it as a frontend template without backend, authentication or an actual AI-service connection. Do not assume a beautiful UI asset is a complete working product. Your agent must verify what functionality is present and implement the missing application logic separately.

### 2.4 Design-system example

HorizonX's MARGIN design system is a useful reference. Its public description includes:

- Semantic colour foundations, including paper, sheet, pencil and graphite roles.
- Inter and Source Serif 4 typography roles.
- Spacing and imagery foundations.
- A defined accent colour and a coordinated sticky-note palette.
- Component styles for buttons, pills, cards, panels, dialogs, forms, navigation, feedback and tables.
- Theme configuration and CSS tokens.
- HTML component specimens and written foundations.
- A starter landing page and a presentation deck.

The listed package includes `theme.json` and `styles.css`. The important lesson is that a design system is not a colour palette. It is tokens, component rules, visual roles, states, examples and usage guidance.

### 2.5 What the public material does not establish

The research reviewed HorizonX's public product pages, collections, documentation and MCP documentation. It did not include a line-by-line audit of gated downloadable archives or private server source code.

The reviewed public material establishes a strong design-library, editor and agent-tool workflow. It does not establish that HorizonX itself performs the full autonomous lifecycle proposed in this blueprint: business research, complete site strategy, backend implementation, live integrations, browser-based site-wide testing, production deployment and ongoing site maintenance. Treat these as opportunities to build and validate, not as claims about hidden HorizonX capabilities.

---

## 3. Product definition: what your agent should become

The product should not be marketed or architected as a prompt-to-HTML toy. It should be a **Website Design & Engineering Agent** with controlled specialist capabilities.

### 3.1 Core customer journeys

Support at least these journeys:

**A. Create a new website**

The customer describes the business, audience, services/products, market, brand, goals and technical requirements. The agent researches, proposes site structure and creative directions, creates a design system, writes the website, verifies it and prepares a deployment.

**B. Redesign an existing website**

The agent inspects the existing pages and codebase, identifies weak content/UX/design/performance, produces a redesign proposal and updates the site without destroying working integrations or unrelated files.

**C. Recreate a reference direction**

The customer supplies a URL, screenshot, Figma file or visual references. The agent extracts layout, typography, spacing, colour, motion and component patterns, then creates an original implementation using the customer's own brand and assets. It must not blindly copy protected branding, proprietary source code or copyrighted assets.

**D. Add a feature or section**

The customer asks for a pricing page, product gallery, booking flow, comparison table, dashboard, checkout, navigation or animation. The agent inspects the existing design system and code before implementation, and preserves existing functionality.

**E. Improve an existing project**

The agent audits responsiveness, performance, accessibility, SEO, usability, broken links, forms, conversion paths and code quality, then proposes and applies prioritized repairs.

### 3.2 Specialist roles

Use one orchestrator and specialist workflows with explicit handoffs. Avoid spawning a large number of uncoordinated agents that write conflicting code.

| Specialist | Responsibility | Required output |
|---|---|---|
| Project strategist | Understands business model, audience, offer, market and conversion objective | `project-brief.json` |
| Research analyst | Reviews customer-provided references and relevant public competitors | `research-report.json` |
| UX architect | Defines information architecture, user journeys and sitemap | `sitemap.json`, `user-flows.json` |
| Art director | Defines creative direction and visual concept | `art-direction.md`, reference board |
| Design-system designer | Defines tokens, rules, themes and component styles | `design-system.json`, `DESIGN.md` |
| Content strategist/copywriter | Creates page structure, persuasive copy and metadata | `content.json` |
| UI designer | Designs page compositions and interaction states | Page specifications and preview |
| Front-end engineer | Implements accessible, maintainable, responsive code | Working components and routes |
| Motion/3D engineer | Implements appropriate interaction, animation and 3D | Motion configuration and code |
| Integration engineer | Connects forms, CMS, analytics, CRM, commerce and APIs | Integration manifests and tests |
| QA engineer | Runs visual, functional, responsive and technical checks | `qa-report.json` |
| SEO and conversion specialist | Checks search visibility, content intent and conversion paths | SEO/CRO audit |

Each specialist should have a defined input schema, output schema, allowed tools, stop conditions and acceptance criteria. The orchestrator owns the project state and resolves conflicting recommendations.

---

## 4. The website creation workflow

Implement a phase-based workflow with durable project artifacts. The agent should not depend on a long chat transcript as its only memory of the project.

### Phase 1 — Discovery and briefing

Collect and structure:

- Business name, industry, location/markets and business model.
- Main offer, products/services, differentiators and proof points.
- Target customer groups, buying motivations and objections.
- Primary conversion goal: lead, call, booking, sale, signup, demo or download.
- Required pages, languages and content.
- Existing brand assets, logos, fonts, photos, video and brand guidelines.
- Reference websites and competitor URLs.
- Existing code repository, framework, hosting and third-party services.
- Required functionality: contact forms, bookings, search, accounts, payments, CMS, ecommerce, dashboards or integrations.
- Legal, industry and privacy constraints.

Do not ask every question in a giant questionnaire. Infer low-risk defaults, identify material gaps and ask only the questions that block a good result. Mark assumptions explicitly.

**Deliverable:** `project-brief.json` with requirements, assumptions, exclusions, constraints, success criteria and source references.

### Phase 2 — Project and reference inspection

Before editing an existing project:

1. Identify its framework, package manager, routing, styling system and build scripts.
2. Inspect folder structure, existing components, design tokens and installed dependencies.
3. Identify working APIs, authentication, database, CMS, forms and integrations.
4. Run the current build/tests where possible to establish a baseline.
5. Identify files that must not be overwritten.

For supplied reference websites or Figma files:

- Capture desktop and mobile screenshots.
- Identify page sections and layout hierarchy.
- Extract typography, colours, spacing, radii, shadows, borders and breakpoints.
- Note interactions, scroll behaviour and animations.
- Identify assets that must be provided or generated separately.
- Distinguish observed values from inferred values; never present guesses as extracted tokens.

**Deliverable:** `project-inspection.json` and `reference-analysis.json`.

### Phase 3 — Strategy and information architecture

Create:

- Sitemap and page purpose.
- Navigation hierarchy.
- User journeys and conversion paths.
- Required page sections and content modules.
- Page-level SEO intent and metadata plan.
- Functional requirements and integration plan.
- Content inventory and missing-asset list.

The site should be designed around the real business and conversion goal, not around a generic template.

**Deliverable:** `sitemap.json`, `user-flows.json` and `implementation-plan.json`.

### Phase 4 — Creative direction

Present at least three materially different design directions for significant new projects. Each direction should include:

- Visual references and rationale.
- Typography direction.
- Colour and imagery direction.
- Layout principles.
- Interaction and animation level.
- Example hero and section composition.
- Expected trade-offs in performance, accessibility and complexity.

Do not simply produce three minor colour variations of the same template. Directions should have meaningfully different art direction, such as editorial luxury, refined corporate, expressive product-led, minimal technology or immersive cinematic.

The agent should make a recommendation based on the brand, audience and objective, while allowing the customer to choose.

**Deliverable:** `art-direction.md` and selected direction ID.

### Phase 5 — Design-system generation

Generate the system before building the pages.

Required token groups:

| Group | Examples |
|---|---|
| Colour | Canvas, surface, surface-raised, text-primary, text-muted, border, action, success, warning, danger |
| Typography | Font families, weights, scale, line heights, tracking, measure and responsive rules |
| Spacing | Consistent spacing scale and section spacing |
| Layout | Container widths, grid columns, gutters and alignment |
| Breakpoints | Mobile, tablet, laptop and wide desktop rules |
| Shape | Radii, borders and divider styles |
| Elevation | Shadows, overlays, blur and layer hierarchy |
| Motion | Durations, easing, stagger, distance and reduced-motion behaviour |
| Components | Buttons, links, fields, cards, navigation, dialogs, tables, badges and forms |
| Imagery | Aspect ratios, crop rules, art direction and asset roles |
| Themes | Light/dark modes, contrast variants and brand themes |

Use semantic tokens instead of scattering raw values through components. For example:

```json
{
  "color": {
    "surface": {
      "canvas": "#F7F5F0",
      "panel": "#FFFFFF",
      "raised": "#FCFBF8"
    },
    "text": {
      "primary": "#171717",
      "secondary": "#626262",
      "inverse": "#FFFFFF"
    },
    "action": {
      "primary": "#2457D6",
      "primaryHover": "#1947B5"
    }
  },
  "radius": {
    "control": "0.625rem",
    "card": "1rem",
    "panel": "1.5rem"
  },
  "motion": {
    "fast": "140ms",
    "standard": "240ms",
    "emphasis": "420ms"
  }
}
```

These values are illustrative only. The agent must create values for the actual brand rather than reusing this example blindly.

Create both:

- `design-system.json` for code and validation.
- `DESIGN.md` for human and AI-readable rules, examples, allowed patterns and anti-patterns.

Also generate framework tokens, global styles and a reusable component foundation. Tokens should support controlled updates: changing a brand colour should update all components that use its semantic role.

### Phase 6 — Build pages and functionality

Build one page or major section at a time. For each page:

1. Follow the approved sitemap and content brief.
2. Reuse the existing design system and project components.
3. Search the curated component library for suitable building blocks.
4. Compare candidates for design fit, stack compatibility, dependencies, accessibility and performance.
5. Adapt selected components to the project rather than pasting them in unchanged.
6. Generate original components when the library has no appropriate match.
7. Implement all loading, empty, success, error, disabled and responsive states.
8. Connect real functionality where requested; do not simulate a backend with decorative UI.
9. Preserve existing application behaviour and integrations.

**Non-negotiable:** no fake buttons, placeholder forms, dead navigation, misleading success messages, lorem ipsum in final pages or invented business claims.

### Phase 7 — Visual and technical QA

The agent must verify the actual rendered website, not merely inspect its source code.

Run:

- Production build, type checks, linting and available unit/integration tests.
- Playwright browser checks across routes and key interactions.
- Screenshots at desktop, tablet and mobile sizes.
- Screenshot comparison against reference or approved preview.
- Overflow, clipping, overlap and responsive layout checks.
- Link and route checks.
- Form submission and integration tests.
- Accessibility checks for keyboard, focus, labels, semantics and contrast.
- SEO checks for title, description, canonical, headings, sitemap, robots and structured data where appropriate.
- Performance checks for image loading, fonts, JavaScript, animation cost and Core Web Vitals.
- Security checks for unsafe rendering, exposed secrets and risky dependencies.

Suggested initial browser viewports: 360×800, 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. These are a test matrix, not a claim that they represent every device.

Use Google's current Core Web Vitals good thresholds as performance goals at the 75th percentile: LCP ≤2.5 seconds, INP ≤200 milliseconds and CLS ≤0.1. Measure mobile and desktop separately. Do not claim field performance from a single Lighthouse run; use lab tests during development and real-user data after deployment.

**Deliverable:** `qa-report.json` plus a readable report showing passed checks, failures, screenshots, severity and repairs.

### Phase 8 — Preview, release and handover

- Create a preview deployment or local preview URL.
- Summarize completed pages, integrations and remaining assumptions.
- Show QA results and known limitations.
- Provide build/deployment instructions and environment-variable requirements.
- Require confirmation for production release or destructive operations unless the user has explicitly configured an automation policy.
- Save versioned project artifacts so later requests retain the chosen direction.

---

## 5. Design library and retrieval engine

Build a curated library that combines the best idea from HorizonX with deeper project context.

### 5.1 Library categories

Start with:

1. Full websites and page templates.
2. Landing-page sections.
3. SaaS marketing pages.
4. Ecommerce and product detail pages.
5. Portfolios and agency websites.
6. Dashboards and admin applications.
7. Industry-specific systems: real estate, hospitality, healthcare, finance, construction, education, professional services and retail.
8. Navigation and menus.
9. Hero compositions.
10. Cards, grids, tables and data visualizations.
11. Forms, booking flows and conversion sections.
12. Pricing, comparison and testimonial patterns.
13. Galleries, sliders and image interactions.
14. Motion and scroll effects.
15. 3D and WebGL scenes.
16. Textures, shaders and backgrounds.
17. Icons, illustrations and sound assets.
18. Device/product mockups.
19. Complete design systems.

### 5.2 Asset manifest

Every asset must have structured metadata. Do not rely on the language model reading an arbitrary folder of files to understand what is reusable.

Suggested schema:

```json
{
  "id": "hero-editorial-014",
  "name": "Editorial Split Hero",
  "kind": "section",
  "description": "Editorial hero with oversized type and a split image composition",
  "tags": ["editorial", "luxury", "hero", "split-layout"],
  "industries": ["fashion", "architecture", "hospitality"],
  "supportedFrameworks": ["react", "next", "html"],
  "stylingSystems": ["css-modules", "tailwind"],
  "dependencies": [],
  "propsSchema": {},
  "editorSchema": {},
  "responsiveRules": {},
  "accessibilityNotes": [],
  "performanceProfile": "light",
  "preview": {
    "image": "preview.webp",
    "demo": "https://example.invalid/demo"
  },
  "files": [],
  "license": {
    "type": "internal-commercial",
    "attributionRequired": false
  },
  "version": "1.0.0",
  "tests": []
}
```

The example is a proposed schema, not an actual HorizonX manifest. Replace sample values with verified data.

### 5.3 Intelligent search and ranking

Search should consider more than text similarity. Rank by:

- Semantic relevance to the user's request.
- Fit with the chosen art direction and design tokens.
- Industry and page purpose.
- Framework and styling compatibility.
- Dependency weight and integration difficulty.
- Accessibility status.
- Performance cost.
- Responsive completeness.
- Quality/test status.
- License and usage rights.
- Existing components already in the customer's project.

Offer a shortlist with previews, reasons, risks and compatibility notes. The agent should be able to say that no library component is a good fit and build an original one.

### 5.4 Quality tiers

Use clear quality states such as:

- **Concept:** visual concept, not production verified.
- **Preview-ready:** runs in a preview but has not passed the full production suite.
- **Production-verified:** passed defined build, responsive, accessibility and interaction tests.
- **Deprecated:** available for existing projects but not recommended for new work.

Do not advertise all imported or generated components as production-ready without testing them.

---

## 6. Live visual editors

HorizonX's interactive editor concept is worth matching. Your implementation should make the preview and exported code come from one source of truth.

### 6.1 Editor layout

A practical editor includes:

- Centre: live component or page preview.
- Left: layers, pages, sections or component hierarchy.
- Right: selected component inspector.
- Top: device sizes, theme, undo/redo, preview and export.
- Bottom or side panel: console, diagnostics and animation timeline when relevant.

### 6.2 Required editor controls

For components, expose typed settings such as:

- Colours and gradients.
- Typography, sizing and alignment.
- Padding and gaps.
- Radius, borders and shadows.
- Image selection, crop and focal point.
- Number of items and layout options.
- Hover and active states.
- Animation duration, easing and direction.
- Scroll trigger and stagger values.
- 3D camera, lighting, depth and quality settings where supported.
- Responsive overrides.

### 6.3 Export parity

The exact settings approved in the editor must be used for code generation. Store the component configuration as structured data; render the preview and code from that configuration. Test the exported component in the actual target framework. Never maintain unrelated preview-only and export-only implementations that drift apart.

### 6.4 Useful editing features

- Undo/redo and history.
- Save presets and brand themes.
- Compare before/after.
- Copy a prompt containing all selected settings.
- Export source and required assets.
- Export a screenshot or short presentation video.
- Test at multiple viewports.
- Reset to the original component preset.

---

## 7. The agent's tool/API surface

Implement typed tools with clear input/output schemas. The following is a proposed tool contract, not an existing HorizonX API.

### Project understanding

- `inspect_project`: detect stack, routes, dependencies, existing UI and integration boundaries.
- `inspect_reference`: analyse a URL, screenshot or Figma reference.
- `create_project_brief`: save requirements, assumptions and success criteria.
- `generate_sitemap`: produce routes and page structure.
- `analyse_existing_site`: audit UX, content, design, SEO, performance and accessibility.

### Design system and asset retrieval

- `generate_art_directions`: produce materially different creative concepts.
- `create_design_system`: generate tokens, theme files and `DESIGN.md`.
- `search_assets`: search components, sections, templates, design systems and media.
- `inspect_asset`: reveal source files, props, settings, dependencies, limitations and tests.
- `get_design_system`: retrieve all tokens and usage rules.
- `configure_component`: validate and save chosen settings.
- `export_component`: export to the target framework.

### Site creation and editing

- `generate_page_plan`: convert a page request into sections, content and required behaviours.
- `generate_page`: create a complete page from the approved design system.
- `apply_component`: make a scoped code change to the project.
- `update_existing_page`: modify selected areas while protecting unrelated code.
- `generate_image_assets`: create or prepare approved visual assets.
- `connect_integration`: configure an approved CMS, form, CRM, analytics or commerce adapter.

### Verification and delivery

- `run_build_checks`: run build, lint, type and test commands.
- `run_browser_tests`: exercise routes, navigation, controls and forms.
- `run_visual_review`: capture and compare screenshots.
- `run_accessibility_audit`: run automated checks and report manual-review items.
- `run_seo_audit`: inspect technical SEO and content metadata.
- `run_performance_audit`: measure load and runtime performance.
- `run_security_audit`: check secrets, unsafe patterns and dependency risk.
- `create_preview_deployment`: deploy an isolated preview.
- `create_release_report`: summarize output, test status and remaining risks.

### Tool design rules

- Discovery and inspection should be cheap and repeatable.
- Mutating tools must be scoped to explicit project paths and changes.
- Every code modification should report files changed and why.
- Destructive operations need confirmation or a previously approved policy.
- Every tool should return machine-readable status, diagnostics and next actions.
- Long workflows need durable job state and resumability; the model must not pretend an unfinished operation succeeded.
- Use idempotency keys for operations that may be retried.
- Validate user input and tool output against schemas.
- Maintain an audit trail of code changes and tool calls.

---

## 8. Suggested technical architecture

The exact implementation should fit the existing repository. If starting fresh with a TypeScript ecosystem, a modular monorepo is a sensible default.

```text
apps/
  web/                    # Customer workspace, dashboard and visual editor
  agent-api/              # Agent orchestration and project workflow API
  mcp-server/              # External AI-agent tool interface
  preview-runner/          # Isolated preview and browser-test execution

packages/
  contracts/               # Shared types, schemas and tool contracts
  agent-orchestrator/      # State machine, handoffs, retry and checkpoints
  specialists/             # Strategy, UX, art direction, coding and QA workflows
  project-inspector/       # Framework, route, dependency and codebase analysis
  reference-analyzer/      # URL, screenshot and Figma analysis
  design-system/           # Tokens, theme compiler and DESIGN.md generator
  asset-registry/           # Asset metadata, search and versioning
  page-planner/             # Sitemap, user journeys and page composition
  code-engine/              # Safe code edits, scaffolding and patch application
  framework-adapters/       # Next, React, Svelte, HTML and other supported targets
  asset-pipeline/           # Images, SVG, video, fonts and compression
  integration-adapters/    # CMS, forms, analytics, CRM and commerce
  browser-qa/               # Playwright and screenshot comparison
  quality-engine/           # Accessibility, SEO, performance and security reports
  deployment-adapters/      # Preview and production deployment providers
```

### 8.1 Core project artifacts

Persist these as versioned files or structured database records:

```text
.project/
  project-brief.json
  project-inspection.json
  reference-analysis.json
  research-report.json
  sitemap.json
  user-flows.json
  art-direction.md
  design-system.json
  DESIGN.md
  content.json
  implementation-plan.json
  integration-manifest.json
  qa-report.json
  release-report.md
```

The artifacts create continuity between specialists and between separate sessions. The `design-system.json` should be the machine-readable source of truth; `DESIGN.md` should explain the system in language an engineer and another AI agent can follow.

### 8.2 Safe code execution

Do not let the language model write directly to a production directory or live deployment.

Use:

- An isolated workspace, branch or worktree per change set.
- Repository inspection before edits.
- File allowlists and protected paths.
- Dependency and lockfile review.
- Build/test execution in a sandbox.
- Diff review and rollback support.
- Secrets kept outside generated source files.
- Preview deployments before production.

### 8.3 Persistent data model

At minimum consider entities for:

- `users`, `workspaces`, `projects`.
- `project_versions`, `project_artifacts`, `project_requirements`.
- `reference_sources`, `research_findings`.
- `design_systems`, `design_tokens`, `themes`.
- `assets`, `asset_versions`, `asset_licenses`, `asset_tests`.
- `component_configurations`, `page_compositions`.
- `agent_runs`, `agent_steps`, `tool_invocations`.
- `test_runs`, `test_results`, `screenshots`, `qa_issues`.
- `integrations`, `deployment_previews`, `releases`.

Track asset provenance, licensing, version and test status. Never mix assets with unknown usage rights into a customer deliverable without surfacing that risk.

---

## 9. Quality gates: how to make the agent credible

A page is not complete because the code generator returned JSX or because one desktop screenshot looks impressive.

### 9.1 Definition of done

A website or page should not be marked complete unless:

- The required routes render successfully.
- The production build passes.
- No critical or high-severity runtime errors remain.
- The primary navigation and calls to action work.
- Forms are connected to their declared destination and verified, or explicitly marked as not connected.
- Responsive layouts pass the agreed viewport test matrix.
- No material horizontal overflow, overlap or clipped content remains.
- Images have appropriate sizing, loading strategy and alternative text where needed.
- Keyboard navigation and visible focus work.
- Automated accessibility tests have no unresolved critical blockers.
- Titles, descriptions, canonical handling and indexability rules are configured.
- Internal links resolve.
- Performance checks are reported.
- The handover identifies anything that still needs human or customer input.

### 9.2 Performance targets

Use Core Web Vitals as measurable acceptance criteria, with field data evaluated separately from lab tests. Google's documented good thresholds are:

| Metric | Good threshold |
|---|---:|
| LCP | ≤ 2.5 seconds |
| INP | ≤ 200 milliseconds |
| CLS | ≤ 0.1 |

Evaluate at the 75th percentile, separately for mobile and desktop, once field data exists. A Lighthouse score is useful for diagnosis but is not a substitute for real-user measurements.

### 9.3 Visual QA loop

Implement a repeatable loop:

1. Capture the target/reference at a known viewport.
2. Capture the generated page at the same viewport.
3. Align screenshots and compare them using pixel and perceptual metrics.
4. Locate large visual differences: section geometry, type scale, spacing, image crop, colour, contrast and motion states.
5. Send structured differences to the implementation agent.
6. Make a scoped correction.
7. Re-run visual and functional tests.
8. Save the before/after evidence.

Do not rely on a single image-difference score. Dynamic content, animation and font rendering can create false positives. Use stable test data, animation control and region-aware comparisons.

### 9.4 Accessibility and motion

Target WCAG 2.2 AA as the implementation standard. Include:

- Semantic landmarks and heading hierarchy.
- Labels and error messages for inputs.
- Keyboard-operable controls.
- Visible focus states.
- Contrast checks.
- Appropriate alt text.
- Reduced-motion support.
- No interaction that depends only on hover.
- Accessible dialog focus management.
- Mobile touch target consideration.

3D and animation should be optional enhancements, not barriers to content or navigation.

---

## 10. What to build first: phased roadmap

Do not attempt to build a massive asset marketplace, a visual editor, every framework adapter and a complete autonomous agency at once. Prioritize the capabilities that make the agent useful end to end.

### P0 — Establish a reliable website-building agent

**Goal:** A customer can provide a business brief and receive a well-designed, responsive, multi-page website with working basic interactions.

Build:

1. Project intake and structured brief.
2. Existing-project inspector.
3. Sitemap and page planner.
4. Three creative directions and selection.
5. Design-system tokens and `DESIGN.md` generation.
6. A curated initial library of 20–30 genuinely high-quality templates/sections/components.
7. Page and component generation for the primary framework.
8. Responsive preview.
9. Build, Playwright and basic accessibility checks.
10. Screenshot-based visual correction loop.
11. Clear QA and handover report.

**Exit criteria:** It creates a complete multi-page marketing site, passes the production build, has working navigation/forms where configured, and passes the agreed viewport test matrix.

### P1 — Reach HorizonX-style design tooling

**Goal:** A strong professional library and browser-based creative system.

Build:

1. Searchable and tagged asset registry.
2. Full-page, section and component asset formats.
3. Typed component parameter schemas.
4. Live preview and inspector controls.
5. HTML and React export first; add Svelte and other adapters based on demand.
6. Design-system-aware component adaptation.
7. Texture and shader editors.
8. Motion presets and accessible reduced-motion behaviour.
9. Copy-prompt/export configuration.
10. MCP server with search, inspect, configure, export and quota/project tools.

**Exit criteria:** A coding agent can search, compare, inspect, customize and insert tested components that follow an existing project's design system.

### P2 — Become a full professional website engineering platform

**Goal:** The agent can handle the real work surrounding the interface.

Build:

1. Forms, bookings, CRM and CMS adapters.
2. Authentication and account flows where required.
3. Ecommerce/catalogue/checkout integrations where required.
4. Analytics and conversion tracking.
5. SEO and structured-data generation.
6. Advanced accessibility, performance and security audits.
7. Preview deployments and release controls.
8. Versioning, diffs, rollback and project maintenance.
9. Reference/Figma ingestion and design-token extraction.
10. Client approval and review workflows.

### P3 — Establish a defensible creative advantage

**Goal:** Offer capabilities that a conventional template marketplace cannot easily match.

Build:

- Custom 3D/WebGL scene generation and optimization.
- Advanced scroll storytelling and motion composition.
- Textures, shader and image/video treatment editors.
- Product/device mockup studio with video export.
- AI-generated visual asset pipeline with brand consistency.
- Multilingual and right-to-left website support.
- Industry-specific UX and conversion systems.
- Automated website maintenance and continuous QA.
- Performance-aware creative alternatives for low-powered devices.

---

## 11. What not to build or do

1. **Do not build only a template library.** That leaves you competing on asset quantity and curation alone.
2. **Do not make one-shot generation the main workflow.** It encourages generic pages and makes quality hard to control.
3. **Do not copy HorizonX's designs or proprietary source.** Learn from the product model; create original assets and licensed integrations.
4. **Do not add 3D to every project.** Use it only when it strengthens the brand and objective.
5. **Do not allow decorative controls.** Every UI control should have an observable working behaviour.
6. **Do not claim production-ready without tests.** Store the quality status and evidence per asset and project.
7. **Do not modify a customer's existing codebase blindly.** Inspect first, scope the change and preserve existing behaviour.
8. **Do not force every asset into every framework.** Support the formats where the component can be implemented and tested properly.
9. **Do not invent business copy, customer reviews, awards, statistics or regulatory claims.** Mark missing proof as a content requirement.
10. **Do not optimize only for desktop screenshots.** Mobile, accessibility, loading, forms and actual interaction are part of the product.
11. **Do not let specialists produce contradictory design systems.** Keep a single versioned source of truth.
12. **Do not make the library's aesthetic the default for every customer.** The agent should adapt to each brand and brief.

---

## 12. How to measure whether you are beating the benchmark

Use a scorecard rather than a subjective claim that the agent is better.

| Capability | HorizonX public benchmark | Your target |
|---|---|---|
| Asset catalogue | Templates, sections, components, design systems and media | Same breadth over time, with provenance and test metadata |
| Natural-language retrieval | Documented semantic component/library search | Context-aware retrieval using brand, brief, stack and quality |
| Component inspection | Settings, ranges, formats and dependencies | Same, plus accessibility, performance, responsive rules and test history |
| Export | HTML, React and Svelte for documented editor assets | Multi-framework exports with verified integration tests |
| Design-system access | `DESIGN.md` and design-system packages | Structured tokens plus human/agent rules and validation |
| Live editor | Interactive component preview and settings | Full page/section editor with responsive and project-level context |
| Business understanding | Not established as a complete public workflow | Structured business and conversion strategy |
| Full website generation | Library and coding-agent workflow | Complete website lifecycle from brief to release |
| Existing-project safety | Agent can integrate and preserve specified sections in examples | Explicit project inspection, safe diffs, tests and rollback |
| Functional integrations | Not established as an all-in-one public service | Real CMS, forms, booking, CRM, commerce and API adapters |
| Visual QA | Preview-first asset configuration | Site-wide screenshot comparisons and iterative correction |
| Accessibility/SEO/performance | Some asset-level safeguards are documented | Full project audits with measurable acceptance criteria |
| Deployment and maintenance | Not established by the reviewed public MCP tools | Preview, release, rollback and ongoing monitoring |

### Suggested internal scorecard

Score every delivered project from 0–5 in these dimensions:

- Business understanding.
- Content quality and factual accuracy.
- UX and information architecture.
- Visual distinctiveness.
- Design-system consistency.
- Responsive quality.
- Interaction and functional completeness.
- Accessibility.
- SEO readiness.
- Performance.
- Code maintainability.
- Test coverage and evidence.

Do not permit a high overall score to hide a critical failure. Define hard gates for broken builds, broken routes, non-working primary actions, severe accessibility problems, exposed secrets and unverified integrations.

---

## 13. The strategic recommendation

Your winning proposition should be:

**HorizonX helps coding agents find and export excellent design building blocks. Your agent should understand the business, design the complete experience, engineer it inside the customer's real project, and verify the finished website.**

Build the project in this order:

1. The end-to-end website creation workflow.
2. Project and reference inspection.
3. Design-system generation and consistency.
4. A small but exceptionally good asset library.
5. Live preview, component controls and code export.
6. Browser-based visual and functional QA.
7. Real integrations, deployment and maintenance.
8. Advanced 3D, texture, shader and mockup editors.

The most valuable competitive advantage will be **measurable output quality**, not the number of agents, prompts, templates or visual effects. A smaller library of tested, compatible assets combined with a reliable end-to-end workflow is a better first product than a huge collection of beautiful but unverified components.

---

## 14. Public references reviewed

- [HorizonX homepage and pricing](https://horizonx.so/) — catalogue, product families, plans and public positioning.
- [HorizonX documentation](https://horizonx.so/docs) — library formats, editors, exports, Figma workflow and design-system practices.
- [HorizonX MCP documentation](https://horizonx.so/mcp) — public agent workflow, tool descriptions, transport and examples.
- [Design collections](https://horizonx.so/collections) — public catalogue categories.
- [Dashboard collection](https://horizonx.so/collections/dashboard-templates) — dashboard catalogue and documented design patterns.
- [MARGIN design system](https://horizonx.so/explore/margin) — public design-system package description.
- [Maison Arc Gallery](https://horizonx.so/explore/maison-arc-gallery) — public source/stack and interaction description.
- [Plasma Orb](https://horizonx.so/tools/plasma-orb) — public WebGL tool and export description.
- [Kurage Dashboard](https://horizonx.so/explore/kurage-dashboard) — public frontend template scope and limitations.
- [Google Core Web Vitals](https://web.dev/articles/vitals) — performance metrics and good thresholds.

**Scope note:** This is a public-product benchmark, not a source-code audit of HorizonX's gated downloadable packages or the user's own website-designer-agent repository. A repository-specific gap assessment requires the actual project URL or source files.
