> A record of the owner's filed papers, kept as filed; it is not direction.
> Replaced by org/org.json, org/services.json and LEDGER 5de and 5di.

# Autonomous AI Company — Master Build Plan

**Build brief for Claude Code**  
**Version:** 1.0  
**Research date:** 17 December 2026  
**Primary launch market assumption:** UAE, with English and Arabic support designed into the platform from the beginning.  
**Operating model:** Agent-operated, self-service, no internal human operators and no routine human approvals.

---

## 1. Executive mandate

Build one autonomous digital-services company capable of selling and delivering the following services through a single customer account and a shared operating system:

1. **Social and growth:** social strategy, content, design, video, publishing, community management, paid social, creators/UGC, social listening, analytics and conversion optimisation.
2. **Brand identity and business kits:** positioning, naming, logos, visual identity, brand guidelines, stationery, business cards, digital business cards, email signatures, company profiles, presentations, packaging and reusable branded templates.
3. **Websites and digital experiences:** discovery, UX, design systems, high-fidelity pages, frontend/backend development, CMS, integrations, accessibility, SEO foundations, deployment, monitoring and ongoing optimisation.
4. **SEO, AEO and GEO:** technical SEO, local SEO, content strategy, on-page optimisation, structured data, entity building, digital PR, AI-search visibility measurement and conversion tracking.
5. **Company operations:** acquisition, sales, qualification, onboarding, billing, support, retention, finance operations, quality assurance, compliance, security and internal product improvement.

The objective is not to create a chatbot that calls several APIs. The objective is to create a **self-operating company with a persistent memory of every client, explicit decision rights, reliable workflows, a measurable quality system and the ability to execute work in production**.

### 1.1 The operating promise

- No internal employee is required to produce, review, approve, schedule, publish, report, invoice or support ordinary client work.
- No founder approval is required for routine delivery or decisions that fall inside the company's policies and the customer's pre-authorised scope.
- Customers provide initial business information, connect their accounts, grant the required permissions and set commercial limits. They do not need to approve every post, design, page, campaign change or SEO task.
- The agents make normal operating decisions autonomously. They can rework, retry, change tactics, reallocate resources inside a customer's authorised budget, pause unsafe work, issue policy-based credits/refunds, or decline a task.
- When the system cannot safely or legally act, it must **fail closed**: stop the affected action, preserve the work, explain the reason to the customer and request the missing customer input where possible. It must not invent a human escalation path.

### 1.2 What “no human interference” does and does not mean

It means no internal human is part of the delivery chain or decision hierarchy. It does not mean bypassing platform terms, client permissions, laws, third-party approval processes, or missing business facts. Some integrations have mandatory app reviews, account types, permissions, per-action consent or publishing limitations. The company must expose those limits in onboarding and offer a compliant fallback.

**Important example:** TikTok's Content Posting API requires an audited app for public direct posting, an authorised `video.publish` scope, creator information to be queried, and explicit consent before a direct post is initiated. Google Business Profile has specific authorisation, project and consent requirements. Build platform adapters around the actual rules rather than assuming every channel can be operated in unrestricted background mode. See the [TikTok Content Posting API](https://developers.tiktok.com/docs/en/content-posting-api-overview), [TikTok Direct Post requirements](https://developers.tiktok.com/docs/en/content-posting-api-get-started), and [Google Business Profile API policies](https://developers.google.com/my-business/content/policies).

### 1.3 The strategic architecture

Do not build four disconnected products. Build a common platform with four service studios:

- **Brand Studio** — creates and maintains the client's brand system.
- **Web Studio** — turns the brand and business strategy into a working digital product.
- **Social & Growth Studio** — creates attention, engagement, demand and measurable sales.
- **Search Intelligence Studio** — grows discovery in conventional search and AI answer engines.

All four studios use the same **Client Business Graph** and **Brand Brain**. This is the main competitive advantage: information discovered during brand strategy informs the website, the website informs SEO, SEO questions inform social content, social performance informs paid creative, and customer conversations inform the next business strategy.

---

## 2. Competitive benchmark: what to learn and what to outperform

This is a public-capability benchmark, not a claim that every competitor exposes every feature or that their internal technology has been independently audited. Use the official pages linked below as the evidence base. Recheck pricing, product limits, APIs and service scope before implementing a directly comparable feature.

### 2.1 Social media, creative and growth competitors

| Competitor | Observable strength to benchmark | What our system must do better |
|---|---|---|
| [Feedbird](https://feedbird.com/) | Productised social management with configurable services, branded posts, short-form video, paid ads, SEO, email and add-ons. It combines low entry pricing with a sizeable human creative team and account support. [Services/pricing](https://feedbird.com/pricing/) | Deliver the same breadth through autonomous workflows, not a large creative labour pool. Make strategy, media, community, attribution and revenue outcomes part of one system rather than treating posts as the product. |
| [MixBloom](https://www.mixbloom.com/) | White-label agency delivery, custom graphics/video/captions, brand voice discovery, recurring content batches, review dashboard and scheduling/publishing. Its current model relies on people and client review/approval. [White-label offer](https://www.mixbloom.com/white-label-social-media-management) | Keep its client-facing clarity and agency-style portal, but replace internal handoffs and approval queues with autonomous QA, policy-based publishing and continuous optimisation. Include community management rather than stopping at content creation. |
| [LYFE Marketing](https://www.lyfemarketing.com/) | Social strategy and content, paid social, creative, lead generation, multi-channel digital marketing and reported business results. Its paid-social page describes strategy, creative, targeting and reporting. [Paid social](https://www.lyfemarketing.com/services/social-media-advertising-services/) | Connect every content and media decision to the client's CRM, qualified leads, sales and customer value. Make the system run experiments and move budget based on measured outcomes. |
| [99 Dollar Social](https://www.99dollarsocial.com/) | Low-cost recurring social content, platform publishing, calendar, analytics and add-ons. It differentiates itself through human-created and reviewed content, while its standard workflow requires client approval before publishing. [Service](https://www.99dollarsocial.com/social-media-management) | Beat the economics through reusable agent workflows and automated production while retaining brand-specific output. Include DMs, comments, escalation policies, conversion tracking and strategic recommendations. |
| [Superside](https://www.superside.com/) | Broad AI-native creative operation: social, advertising, presentations, illustration, print, packaging, video, motion, email, web design, brand identity and strategy. Its Brand Brain and platform preserve client context; human creatives still lead quality and strategy. [What it offers](https://www.superside.com/llm-info) | Build the equivalent persistent Brand Brain and multi-format production capability, but let agent teams own the complete delivery loop. Make every output traceable to a brief, brand rules, usage rights and automated quality scores. |
| [VaynerMedia](https://vaynermedia.com/) | Social-first creative and strategy, cultural relevance, platform-specific content, paid amplification, media planning, buying and optimisation against business outcomes. [Creative](https://vaynermedia.com/creative/) · [Media](https://vaynermedia.com/media/) | Create a continuously updated culture/audience intelligence system, then connect organic creative tests to paid campaigns, sales and budget reallocation without a human account team. |
| [We Are Social](https://wearesocial.com/me/) | Socially-led creative strategy, influencer expertise, knowledge of online communities, cultures and subcultures, and regionally relevant creative. [Middle East](https://wearesocial.com/me/) | Automate social listening, culture/format research and platform-native adaptation. Do not imitate global-agency campaign work superficially; build an evidence trail from insight to creative to results. |
| [Jellyfish](https://www.jellyfish.com/) | Integrated media, creative, data and technology, with generative-AI production and tools to accelerate asset creation and media planning. | Build a shared data layer where production, media and customer outcomes update each other. Make all models, prompts, asset costs and performance evidence auditable. |
| [Monks](https://www.monks.com/) | Unified marketing and technology capabilities, AI-powered workflows, media acceleration, creative production, data, platforms, social, commerce and technology services. [Capabilities](https://www.monks.com/what-we-do) | Make that integrated operating model accessible to smaller businesses through self-service onboarding, standardised service modules and lower delivery cost. Keep enterprise-grade observability and reliability. |
| [Whalar](https://www.whalar.com/) | End-to-end creator programmes: creator discovery, vetting, contracting, onboarding, payments, content approval, paid amplification, measurement, events and creator-led strategy. [Capabilities](https://www.whalar.com/capabilities) | Automate creator discovery, audience analysis, fit/safety checks, rights records, briefing, deliverable tracking and ROI. Use a creator marketplace with transparent consent and rights rather than an informal list of influencers. |
| [Viral Nation](https://www.viralnation.com/) | The closest social operating-system benchmark: strategy, creators, social creative, paid, community, social commerce, experiential, measurement and governance linked by SocialAI, CreatorOS and brand-safety capabilities. [Services](https://www.viralnation.com/services) · [Measurement](https://www.viralnation.com/services/business-intelligence) · [Community](https://www.viralnation.com/services/community-management) | Treat its connected intelligence model as the minimum strategic benchmark. Differentiate with autonomous multi-service delivery, a unified client business graph, cross-studio execution and an accessible self-serve commercial model. |
| [Ignite Social Media](https://www.ignitesocialmedia.com/) | Social strategy, editorial planning, content production, community management, paid media, influencer marketing, reporting and optimisation. [Strategy](https://www.ignitesocialmedia.com/services/strategy/) · [FAQ](https://www.ignitesocialmedia.com/frequently-asked-questions/) | Automate the daily monitoring and optimisation loop while maintaining a strong crisis protocol, brand voice and evidence-based reporting. |
| [Ogilvy](https://www.ogilvy.com/) | Broad brand-building, advertising, PR, influence, consulting, customer experience, earned/social content and reputation capabilities. [Capabilities](https://www.ogilvy.com/about) · [PR & Influence](https://www.ogilvy.com/capabilities/pr-influence) | Build brand strategy and campaign originality into the agent system. Do not confuse high-volume generated assets with differentiated strategic ideas. Measure brand and commercial impact. |
| [Edelman](https://www.edelman.com/) | Reputation, trust, corporate communications, crisis/risk, brand marketing, creator marketing, digital, public affairs and measurement. [Expertise](https://www.edelman.com/expertise) | Provide automated monitoring, risk detection, stakeholder-message consistency and a safe response system. For high-impact reputational or legal situations, pause rather than fabricate a response or act beyond authorised policy. |

**Social benchmark conclusion:** combine the integrated system thinking of Viral Nation, the culture and social-first creative mindset of VaynerMedia/We Are Social, the production breadth of Superside, the media/data integration of Monks/Jellyfish, and the productised onboarding/pricing experience of Feedbird/99 Dollar Social. The differentiator is that the entire system runs as one accountable agent company.

### 2.2 Logo, branding and business-kit competitors

| Competitor | Observable strength to benchmark | What our system must do better |
|---|---|---|
| [Looka](https://looka.com/) | AI-assisted logo creation and a brand kit with hundreds of branded templates: social assets, business cards, email signatures, letterheads, invoices, guidelines, ads and more. [Brand Kit](https://looka.com/brand-kit/) | Move beyond templates. Start from positioning and a real business model, create a differentiated visual identity, then generate a complete editable asset system with consistent tokens and export formats. |
| [Brandmark](https://brandmark.io/) | Logo generator with brand guide, source files, one-page websites, social graphics, business cards, animated designs, invoice and presentation templates. It offers browser editing and commercial-use packages. | Make identity concepts strategy-led, test them across real contexts and provide a complete handoff into the website, social, documents and email signature engines. |
| [BrandCrowd](https://www.brandcrowd.com/) | Large template library and editor for logos, business cards, social graphics, email signatures, letterheads and other collateral. [Logo maker](https://www.brandcrowd.com/logo-maker) | Deliver fewer, stronger, brand-specific directions rather than overwhelming users with generic permutations. Include SVG/vector quality checks, design-token consistency and automated asset versioning. |
| [Blinq](https://blinq.me/) | Digital business cards, QR/NFC sharing, contact enrichment, lead capture, CRM integrations, team templates and analytics. [Business cards](https://blinq.me/solutions/digital-business-card) | Treat digital cards as one deliverable in a complete brand and sales-presence kit. Connect cards, contact capture and lead routing to the client's CRM and follow-up workflows. |
| [HiHello](https://www.hihello.com/) | Professional-presence platform for digital business cards, team directories, email signatures, virtual backgrounds, lead capture, team controls and CRM/HR integrations. [FAQ](https://www.hihello.com/faq) | Offer automated generation and maintenance of every touchpoint from the same Brand Brain, including staff/role variants and analytics, without separate manual design work. |
| [Skyne](https://skyne.com/) | Brand strategy, research, naming, brand identity, packaging, customer journeys, go-to-market, digital design and innovation rooted in Middle East market experience. [Expertise](https://skyne.com/our-expertise) | Add strategy depth to logo generation: market/competitor analysis, positioning alternatives, audience fit and a traceable rationale for every recommended direction. |
| [Red Marrow](https://www.marrow.red/) | Dubai-based brand strategy and storytelling, brand identity, content, packaging, website, digital, SEO/SEM and broader brand engagement. [Capabilities](https://www.marrow.red/capabilities/) | Connect the strategic brand foundation to production and ongoing performance. A brand book should function as machine-readable operating instructions, not just a PDF. |
| [Vowels](https://vowels.ae/) | UAE branding and digital design services: logo, brand strategy, naming, guidelines, web design, packaging, rebranding and company profiles. [Services](https://vowels.ae/services/) | Automate the full set of collateral and keep every asset editable, versioned and automatically refreshed when the brand changes. |
| [Aimstyle](https://www.aimstyle.com/) | Dubai/Jordan brand transformation, identity creation, creative design, UX/UI, motion graphics, web/digital/social and franchise support. [Services](https://www.aimstyle.com/services) | Combine its broad touchpoint scope with a single data-backed design-to-deployment pipeline. Add automatic quality, accessibility and implementation checks. |

**Category distinction:** Blinq and HiHello are primarily digital professional-presence/contact-capture platforms, not direct substitutes for a full brand-identity agency. Benchmark them for digital cards, team branding, lead capture, email signatures and integrations.

### 2.3 SEO, AEO and GEO competitors

| Competitor | Observable strength to benchmark | What our system must do better |
|---|---|---|
| [SEO Sherpa](https://seosherpa.com/ae-en/) | Technical SEO, content marketing, link acquisition, digital PR, paid search and CRO. Strong emphasis on complex technical implementations, migration and revenue outcomes. [Technical SEO](https://seosherpa.com/technical-seo/) · [Services](https://seosherpa.com/ae-en/services/) | Run technical audits continuously, convert findings into executable engineering tasks and connect search changes to revenue rather than simply ranking reports. |
| [AY Rank](https://www.ayrank.com/) | GEO-specialist methodology: AI visibility audit, entity foundation, citation-ready content, authority deployment and multi-engine citation tracking. [Methodology](https://www.ayrank.com/methodology) · [Citation tracking](https://www.ayrank.com/methodology/citation-tracking) | Make the audit-to-execution loop autonomous and continuous. Compare competitors, source citations and query groups, then ship fixes and report measured changes. |
| [Digital Gravity](https://www.digitalgravity.ae/) | Integrated UAE digital agency covering website/app development, UI/UX, SEO, social, paid media, branding, AI and GEO. [Services](https://www.digitalgravity.ae/services/) · [GEO](https://www.digitalgravity.ae/services/generative-engine-optimization-geo-agency/) | Connect website changes, brand, paid and search under one data model so the client does not have to coordinate separate providers. |
| [SEO Tech Experts](https://www.seotechexperts.ae/) | UAE technical/local SEO, Arabic SEO, AEO/GEO, structured data, AI crawler readiness, voice, ecommerce, enterprise and PPC capabilities. | Deliver multilingual technical execution and reliable monitoring as an integrated agent workflow. Keep all content factual and avoid unsupported “AI ranking” promises. |
| [Mutant Media](https://www.mutant.ae/) | UAE-focused integrated creative and growth agency with SEO/GEO, technical fixes, local listings, English/Arabic content, digital PR and AI-visibility tracking. [SEO/GEO service](https://www.mutant.ae/expertise/seo-geo-ai-search-optimisation) · [GEO launch detail](https://www.mutant.ae/insights/mutant-media-launches-seo-geo-service-uae) | Combine the UAE/local knowledge with a persistent autonomous execution system and an always-on measurement loop spanning the website, social and conversions. |

**SEO/GEO benchmark conclusion:** copy the discipline of AY Rank's repeatable query baselines and SEO Sherpa's technical/CRO depth, while matching the integrated service scope of Digital Gravity and Mutant. Never sell guaranteed AI citations or guaranteed search rankings as if they were controllable outputs.

### 2.4 Website and design-system benchmark: HorizonX

[HorizonX](https://horizonx.so/) is an important design-production benchmark, but the distinction matters: its public product is primarily a **curated UI/code/design asset library with browser-based editors and AI-agent/MCP access**, not a complete autonomous website agency. Its catalogue includes full-page templates, sections, components, UI kits, code/Figma exports, interactive tools, textures, shaders, 3D environments and mockups. [How it works](https://horizonx.so/docs) · [Pricing/features](https://horizonx.so/pricing).

Build beyond this in three ways:

1. **A proprietary original design library:** polished templates, components, motion patterns, 3D scenes, layouts, typography systems and industry-specific design patterns. All assets must be original, properly licensed or open-source under compatible licences. Do not copy HorizonX assets, source code, design files or proprietary content.
2. **A design-to-code production engine:** the agent should select a coherent art direction, define tokens, generate pages and components, implement real interactions, test responsive states and deploy a working website—not merely export a design asset.
3. **An autonomous lifecycle:** discovery, strategy, copy, asset generation, engineering, SEO, analytics, monitoring, conversion experiments and continuous improvement after deployment.

**Target:** HorizonX-level visual craft and component reuse, plus a complete production-grade website builder and autonomous website operations team.

---

## 3. Product definition and customer experience

### 3.1 One account, one business brain, multiple service studios

Every customer gets one workspace. The initial onboarding creates a persistent business record. The customer can then activate one studio or the full company.

The workspace must include:

- Business profile, market, locations, products/services and differentiators.
- Customer personas, buying triggers, objections, language and journey stages.
- Competitors and market evidence.
- Brand positioning, voice, messaging, visual identity and prohibited claims.
- Service objectives, target KPIs, budgets and operating constraints.
- Connected social, ad, analytics, website, domain, CRM and listing accounts.
- Asset library, content history, campaigns, website versions and SEO changes.
- Agent decisions, tool calls, evidence, policies applied and outcomes.

### 3.2 Customer journey: self-service from purchase to ongoing operations

1. Customer chooses a service or outcome package.
2. A guided intake agent asks for the information needed for that service. It can inspect public web assets only where permitted and with clear provenance.
3. The system builds a draft Client Business Graph and identifies missing facts.
4. The customer confirms business facts, brand preferences, market, objectives and scope. This is onboarding input, not approval of every later deliverable.
5. Customer connects third-party accounts through OAuth or official authorisation flows. Never request or store raw social passwords.
6. Customer sets budget ceilings, publishing permissions, brand-safety preferences, retention terms and permitted actions.
7. Agents perform baseline audits and create a roadmap.
8. The customer purchases/activates the chosen plan. Billing and service entitlements are created.
9. Agents execute and continuously optimise inside the authorised scope.
10. The portal reports actions, outcomes, spend, quality, exceptions and next priorities. The customer can change settings or revoke permissions at any time.

### 3.3 Customer-facing autonomy controls

Create a simple policy panel that explains what the company may do without asking again:

- Which social accounts may be published to.
- Which platforms support direct publishing and which require a draft or customer action.
- Which ad accounts may be managed and the approved spending ceiling.
- Which domains/DNS records may be changed.
- Whether websites may be deployed automatically.
- Whether review responses, comments and DMs may be sent.
- Whether creator outreach and UGC contracting are in scope.
- Which languages, markets, products, claims and regulated categories are allowed.
- What refunds/credits the company may issue under the published terms.

The system should default to the most autonomous legal configuration the platform supports, but it must not silently convert a platform's restricted flow into an unauthorised workaround.

---

## 4. Agent organisation and decision rights

Do not implement agents as unstructured chat personas. Every agent must have a mission, input schema, output schema, tools, decision scope, spending/action limits, memory rules, evaluation set and failure behaviour.

### 4.1 Executive and company operations agents

| Agent | Mission | Autonomous decision authority |
|---|---|---|
| CEO Agent | Own company goals, service quality, profitability, client outcomes and cross-studio priorities. | Set quarterly/weekly operating priorities, approve internal resource allocation and resolve conflicts within company policy. It cannot override immutable safety, legal or customer-permission rules. |
| Chief of Staff / Orchestrator | Convert goals into workflows, assign tasks, coordinate dependencies and track deadlines. | Dispatch tasks, retry, re-plan, cancel, reassign and rebalance workloads. |
| Revenue & Growth Agent | Acquire customers and optimise acquisition channels. | Plan campaigns, run approved experiments, change landing-page copy and allocate internal marketing spend within company caps. |
| Sales & Qualification Agent | Qualify inbound leads, match needs to packages and generate proposals. | Quote from approved pricing rules, accept/reject fit, apply allowed discounts and create subscriptions. No unbounded bespoke commitments. |
| Onboarding Agent | Collect facts, connect systems and build the client graph. | Request missing information, validate integration status, configure the workspace and select the correct workflow. |
| Customer Support Agent | Resolve account, service and billing questions using policy and verified data. | Explain status, retry safe tasks, apply policy-based credits/refunds and create service changes. It cannot invent policy or promise unsupported results. |
| Finance & Billing Agent | Invoicing, payment state, subscription entitlements, cost allocation and reconciliation. | Charge, renew, retry, suspend, prorate, credit and refund according to published rules and payment-provider outcomes. |
| Retention Agent | Predict churn and improve value delivery. | Detect risk, trigger service recovery, recommend or apply permitted plan adjustments and communicate evidence-based progress. |
| Compliance & Risk Agent | Enforce legal, platform, privacy, copyright, advertising and brand-safety policies. | Block, constrain, quarantine or reverse prohibited work. It has veto power over external actions. |
| Independent QA / Red-Team Agent | Challenge and verify work produced by other agents. | Reject, request rework, run adversarial checks and prevent deployment/publication until deterministic pass criteria are met. It may not approve its own output. |
| Security & Reliability Agent | Monitor infrastructure, secrets, tenant isolation, incidents and backups. | Rotate/revoke credentials, isolate compromised connections, rollback deployments and disable risky automation. |

### 4.2 Specialist studio agents

| Studio | Agents | Core responsibilities |
|---|---|---|
| Brand Studio | Brand Strategist, Market Researcher, Naming Agent, Logo/Identity Designer, Brand-System Engineer, Collateral Designer, Brand QA | Research, positioning, naming, logo concepts, vector output, palette/type system, guidelines, collateral and brand asset governance. |
| Web Studio | Product Strategist, UX Researcher, Information Architect, Art Director, UI Designer, Frontend Engineer, Backend Engineer, CMS/Integration Engineer, Accessibility QA, Web QA, Release Agent | Discovery, site structure, original visual direction, design tokens, pages, working functionality, content, deployment and monitoring. |
| Social Studio | Social Strategist, Trend/Culture Analyst, Channel Specialist, Copywriter, Art Director, Graphic Designer, Video Producer, Motion Designer, Publisher, Community Agent, Social Listener, Social Analyst | Strategy, platform-native content, production, scheduling, publishing, listening, comment/DM response and performance iteration. |
| Paid Growth Studio | Media Planner, Meta Ads Agent, Google Ads Agent, TikTok Ads Agent, LinkedIn Ads Agent, Creative Testing Agent, Attribution Analyst | Campaign planning, setup, creative variants, budget pacing, audience testing, conversion measurement and optimisation. |
| Creator Studio | Creator Discovery Agent, Creator Safety Agent, Briefing Agent, Rights/Contract Agent, UGC Producer, Creator Performance Analyst | Find and vet creators, assess audience authenticity/brand fit, manage briefs, usage rights, deliverables, payments and performance. |
| Search Studio | SEO Strategist, Technical SEO Crawler, Local SEO Agent, Content Strategist, SEO Writer, Schema Engineer, Digital PR Agent, GEO Analyst, Conversion Analyst | Crawl/indexation, technical fixes, local listings, content, structured data, entities, authority, AI citation research and conversion improvement. |

### 4.3 Decision protocol

Use a deterministic policy engine between every model-generated recommendation and every external tool action.

**Agent workflow:**

1. Agent receives a scoped task and the relevant client context.
2. Agent proposes an action in a typed schema, with expected impact, cost, evidence and reversibility.
3. Policy engine verifies tenant, permissions, scope, budget, platform rules, risk category and action limits.
4. Independent QA checks content/code/data where required.
5. Tool gateway executes only if the action is authorised.
6. Result is verified independently and written to the audit trail.
7. Metrics and new evidence are fed back into the Client Business Graph.

**Risk states:**

- `GREEN`: compliant, reversible and within all limits — execute automatically.
- `AMBER`: quality issue or incomplete evidence — revise, run another evaluator, or hold the affected item. Do not request internal human approval.
- `RED`: prohibited, unauthorised, security-sensitive or potentially harmful — block, roll back where possible, notify the customer and record the reason.

No agent may grant itself broader tool permissions. No agent may modify its own safety policies, spending caps or evaluation threshold.

---

## 5. Shared intelligence: Client Business Graph and Brand Brain

This is the highest-priority shared capability. Without it, every agent will invent or reinterpret the client's business independently.

### 5.1 Client Business Graph

Build a structured, versioned, source-aware model containing:

- `Business`: legal name, public brand name, industry, locations, service area, website, contact channels and business identifiers where supplied.
- `Offer`: product/service, price range, features, exclusions, differentiators, availability and proof.
- `Audience`: segments, demographics where appropriate, intent, pain points, jobs-to-be-done and objections.
- `Positioning`: category, promise, value proposition, proof, tone and competitive whitespace.
- `Competitor`: named rivals, offers, positioning, public content and observed changes.
- `Claims`: approved claims, source, expiry/review date, allowed channels and prohibited variants.
- `Brand`: mission, voice, vocabulary, visual tokens, logo variants, imagery rules and examples.
- `Policy`: markets, languages, regulated categories, prohibited topics, disclaimers and response rules.
- `Objective`: primary goal, KPI, baseline, target, attribution window and measurement source.
- `Consent`: account permissions, publishing permissions, ad budget, domain scope, usage rights and consent evidence.

Every important fact must store source, timestamp, confidence, owner and whether it was customer-provided, publicly observed or inferred. **Inferred facts must never be converted into verified claims without confirmation.**

### 5.2 Brand Brain

Brand Brain is a machine-readable brand operating system, not merely a PDF guideline. It should contain:

- Brand strategy: positioning, personality, archetype if used, values, promise and differentiators.
- Verbal system: voice, tone by channel, vocabulary, phrases to use/avoid, grammar, spelling and Arabic terminology rules.
- Visual system: logos, clear space, minimum sizes, colours, typography, grids, spacing, photography, iconography, illustration, motion and layout rules.
- Component rules: buttons, cards, banners, carousels, charts, email blocks and page patterns.
- Content rules: approved product facts, claims, CTAs, offers, hashtags and disclosure rules.
- Examples: high-performing approved work, rejected work, reasons for rejection and customer feedback.
- Versioning: current version, change history, affected assets and migration actions.

When a client changes its logo, colour palette, service description or positioning, agents must identify affected website pages, social templates, email signatures, business cards and documents and generate a migration plan.

### 5.3 Memory hierarchy

1. Tenant-wide immutable policy and legal constraints.
2. Customer-specific permission and scope.
3. Verified business facts and source evidence.
4. Brand Brain and design tokens.
5. Service strategy and active objectives.
6. Campaign, project and task context.
7. Individual agent working memory.

Short-lived task memory must not override verified customer facts or higher-level rules.

---

## 6. Service line A — autonomous social media and growth company

### 6.1 Capabilities to build

**Strategy and intelligence**

- Audit all connected channels and public brand assets.
- Research competitors, audience questions, platform trends, cultural moments and category content gaps.
- Define channel roles instead of reposting identical content everywhere.
- Build content pillars, funnel stages, campaign themes and a rolling editorial calendar.
- Map each content item to a business objective: awareness, trust, lead generation, conversion, retention or support.

**Content and production**

- Text posts, single-image posts, carousels, stories, reels, shorts, long-form video, interviews, explainers, motion graphics, infographics, product demos, testimonials, case studies, UGC and founder/expert-led formats.
- Platform-native versions for Instagram, Facebook, TikTok, LinkedIn, YouTube, Pinterest, X and Google Business Profile where the integration and service scope permit.
- Distinct hooks, captions, visual language, duration, framing, pacing, subtitles and CTA per platform.
- Video shot lists, scripts, voiceovers, B-roll plans, edit instructions, music rights, captions and aspect-ratio variants.
- Use customer-owned footage first where available, with licensed stock and generated assets as permitted.
- Never use unlicensed music, unauthorised creator likenesses, fabricated testimonials or fake customer reviews.

**Publishing and operations**

- Calendar, timezone-aware scheduling, platform-specific metadata, post-status tracking and retry handling.
- Idempotent publishing: duplicate requests must not create duplicate posts.
- Media validation, thumbnail checks, caption-length checks, links, mentions, tags and disclosure checks.
- Retry transient platform failures; never retry a permanent rejection indefinitely.
- Publish through official platform APIs and preserve the actual post ID, URL, timestamp and response.

**Community and social listening**

- Monitor comments, mentions, DMs, reviews and relevant public conversation where authorised.
- Classify intent: support, purchase, complaint, spam, partnership, press, urgent risk or unrelated.
- Answer using verified business facts and permitted response templates.
- Route high-intent conversations to the client's sales/contact workflow.
- Detect sentiment changes, repeated complaints, product issues and reputation risks.
- Use a policy-based crisis mode that can pause queued content and issue a safe acknowledgement only where an approved response rule exists.

**Paid media and growth**

- Campaign objectives, audience hypotheses, offers, landing-page matching and creative strategy.
- Meta, Google, TikTok and LinkedIn campaign integration through separate adapters.
- Multiple creative variants, controlled testing, campaign pacing, frequency monitoring and conversion feedback.
- Use qualified leads, purchases, CAC, ROAS, contribution margin and customer lifetime value where data is connected—not vanity metrics alone.
- Move spend only inside the customer-authorised ceiling. The system may reduce spend or pause campaigns autonomously; increases must remain inside the explicit approved budget and platform requirements.

**Creator and UGC system**

- Creator search, location/language fit, audience-quality analysis, engagement authenticity and brand-safety checks.
- Contract/brief generation, deliverables, deadlines, content rights, ad usage duration, territory, exclusivity and payment status.
- Creator content must be labelled correctly where advertising/disclosure rules require it.
- Do not scrape private data, fake engagement, buy followers or misrepresent creator reach.

### 6.2 Social content production pipeline

`Research → Brief → Concept → Hook/Angle → Script/Copy → Visual Direction → Asset Production → Platform Adaptation → QA → Policy Check → Schedule/Publish → Monitor → Attribute → Learn`

Each content task should produce a `ContentPackage` with:

- business objective and audience segment;
- insight and source evidence;
- concept, hook and creative rationale;
- channel, format, dimensions and duration;
- caption, CTA, hashtags, alt text and disclosures;
- source assets and licence/rights metadata;
- generated asset files and edit history;
- QA results and policy decisions;
- scheduled/published state and external IDs;
- performance metrics and next experiment.

### 6.3 Social quality gates

Block publishing unless all mandatory checks pass:

- Brand voice and visual system match.
- Product/service facts and claims are supported by the Client Business Graph.
- No fabricated discount, result, testimonial, review, award or endorsement.
- No copyright, likeness, music or creator-rights violation detected.
- Correct spelling, grammar, language variant, subtitle sync and CTA.
- Correct platform format, safe areas, duration and file encoding.
- No accidental personal data, confidential data or credentials in the asset.
- No prohibited or restricted content for the client's sector or target market.
- The independent evaluator has reviewed the final rendered asset, not just the prompt or script.

### 6.4 What “viral” means in the system

Do not promise virality. Build a testing engine that improves the probability of earning attention by testing:

- first-second and first-three-second retention;
- hook clarity and curiosity;
- native platform relevance;
- emotional or practical share value;
- visual novelty and pacing;
- completion rate, rewatches, saves, shares and qualified actions;
- audience fit and timing.

The system should identify repeatable patterns from each client's own data and from properly sourced market observations. Never confuse a high-view post with a post that created commercial value.

---

## 7. Service line B — autonomous branding and business kits

### 7.1 Workflow

`Business Discovery → Market/Competitor Scan → Positioning → Naming → Concept Routes → Logo Design → Visual System → Verbal System → Brand QA → Collateral Generation → Export → Brand Brain Activation`

### 7.2 Required capabilities

**Discovery and strategy**

- Industry and competitor landscape.
- Customer profile, differentiation, brand personality and category expectations.
- Positioning alternatives and rationale.
- Naming generation with pronunciation, spelling, domain and social-handle availability checks.
- Preliminary trademark conflict screening. Clearly label this as screening, not legal clearance or a guarantee of registrability.

**Logo and visual identity**

- Generate multiple genuinely distinct directions, not recolours of one concept.
- Symbol, wordmark, monogram, combination mark and typographic options where appropriate.
- Vector-first construction and export to SVG, PDF, EPS where supported, plus PNG/WebP and transparent variants.
- Horizontal, stacked, icon-only, monochrome, reversed and favicon/app icon variants.
- Clear space, minimum size, contrast and small-scale legibility checks.
- Typography licensing metadata and permitted font usage.
- Colour tokens with HEX, RGB, CMYK and Pantone references only where accurate and available.
- Distinctive graphic system, illustration, photography direction, iconography and motion principles.

**Business kit generator**

- Brand guidelines and brand book.
- Business cards, letterhead, envelopes, invoices, quotations and purchase-order templates.
- Company profile, sales deck, capability statement and proposal templates.
- Email signatures, social profile images, covers, story frames, post templates and ad templates.
- Digital business card with QR code and optional NFC-compatible output.
- Virtual meeting backgrounds.
- Brochure, flyer, poster, event banner and presentation templates.
- Packaging and labels for supported product categories.
- Web-ready design tokens and reusable components.

### 7.3 Brand quality engine

For each candidate identity, run automated tests:

- Distinctiveness versus known client competitors and prior portfolio output.
- Similarity screening against indexed public logo imagery where a lawful/licensed service is available. Similarity screening is not a legal clearance opinion.
- Legibility at favicon, mobile and print sizes.
- Monochrome and reversed rendering.
- Colour contrast and colour-blindness simulation.
- Vector integrity, paths, font embedding/outlining and export correctness.
- Consistency across social, stationery, web, print and digital card examples.
- Industry fit without defaulting to generic industry clichés.

### 7.4 Differentiator

The logo must not be a disconnected download. It becomes the root of the Brand Brain, and every later website section, social asset, email signature, proposal, business card and campaign derives its design tokens from the same approved identity version.

---

## 8. Service line C — autonomous website designer and builder

### 8.1 Website product outcome

A user should be able to describe a business and its goal, provide assets and integrations, and receive a working, deployed, responsive, secure, accessible and search-ready website—not a static mockup or an attractive but broken code export.

### 8.2 End-to-end workflow

1. Discover business goals, audience, conversion action, pages, languages and integrations.
2. Audit existing website, analytics, search performance and competitor experiences if supplied/authorised.
3. Build sitemap, information architecture and conversion journeys.
4. Select a differentiated art direction based on brand and audience—not a default AI landing-page pattern.
5. Define design tokens, layout grid, type scale, spacing, colour system, component rules and responsive breakpoints.
6. Generate a high-fidelity page system with original imagery, illustrations, 3D/motion where appropriate and licensed assets.
7. Implement reusable frontend components and real functionality.
8. Build CMS models, forms, integrations, authentication, search, payments or booking features when scoped.
9. Add analytics, consent controls, schema, metadata, sitemaps, redirects and SEO foundations.
10. Run automated browser, visual, accessibility, security, performance and responsive tests.
11. Deploy to a staging environment, run smoke tests, then publish to an authorised domain.
12. Monitor errors, speed, uptime, conversions and search performance; create autonomous optimisation tasks.

### 8.3 Design engine: what is required to match and exceed HorizonX

Create and maintain an original design asset ecosystem:

- Complete website/page templates by industry and objective.
- Hero systems: editorial, product-led, cinematic, data-led, immersive, 3D, typographic and minimal.
- Components: navigation, mega menus, buttons, cards, pricing, testimonials, comparison tables, feature grids, forms, FAQs, dashboards, footers and mobile navigation.
- Motion: transitions, scroll reveals, interaction states, Lottie/GSAP patterns, reduced-motion variants and WebGL/Three.js effects where justified.
- 3D/visual assets: product mockups, device scenes, backgrounds and interactive demonstrations.
- Texture and image treatment tools with live preview and deterministic export.
- Design-system extraction from an existing website when the customer owns or is authorised to use the source.
- Figma-ready or other editable design exports where implementation permits.
- MCP/tool access so Claude Code and other approved agents can search and retrieve the company's own design library.

Do not use a template as the final answer without adaptation. Require the art director agent to explain why the selected visual system fits the client's positioning and audience.

### 8.4 Engineering requirements

- Semantic HTML and accessible interaction patterns.
- Responsive layouts across mobile, tablet, laptop and large desktop.
- Server-side rendering/static generation where appropriate; client-side interactivity only where needed.
- Reusable design tokens and components; avoid duplicated hand-coded pages.
- Secure server-side handling of secrets and credentials.
- Validated form inputs, spam protection, rate limiting and server-side validation.
- Database migrations and backups for dynamic websites.
- Proper error, loading, empty and success states.
- SEO metadata, canonical URLs, structured data, robots rules and XML sitemap.
- Analytics events for key conversion actions.
- Versioned deployments, preview URLs, rollback and release audit logs.

**Suggested baseline stack:** TypeScript, React/Next.js, a component system with design tokens, PostgreSQL for application data, object storage for assets, and a deploy adapter supporting the selected hosting provider. Keep provider adapters replaceable. Do not hard-wire the entire platform to one host or one LLM.

### 8.5 Website QA gates

- Functional tests for every interactive element and form.
- Playwright browser tests for core user journeys.
- Visual regression across breakpoints and browsers.
- WCAG 2.2 AA accessibility checks as a target standard.
- Core Web Vitals monitoring; target “good” field thresholds where achievable: LCP ≤2.5 seconds, INP ≤200 ms and CLS ≤0.1 at the 75th percentile.
- No critical/high exploitable vulnerabilities in the release scan.
- No broken internal links, missing images, console errors or unhandled API failures in required journeys.
- Correct SEO metadata, canonicals, robots, sitemap, redirects and structured data.
- Rollback must be tested before production launch.

---

## 9. Service line D — autonomous SEO, AEO and GEO

### 9.1 Search strategy model

Treat SEO, AEO and GEO as related but distinct measurement and execution areas:

- **SEO:** improve discoverability and performance in conventional search engines.
- **AEO:** structure authoritative information to answer specific questions clearly.
- **GEO:** improve the likelihood that a brand or source is surfaced, described or cited in generative AI answers.

Do not market GEO as a guaranteed ranking factor. Google's current published guidance says established SEO best practices remain relevant to AI features in Google Search; do not invent special markup or claim a guaranteed route into AI Overviews. See [Google's AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

### 9.2 Workflow

`Access/Scope Check → Crawl → Baseline → Competitor/Query Research → Prioritised Roadmap → Technical Fixes → Content/Entity Work → Distribution/Authority → Re-crawl → Measure → Iterate`

**Technical SEO**

- Crawlability, indexability, canonicalisation, rendering, internal linking, redirects, pagination, site architecture and orphan pages.
- XML sitemaps, robots.txt, status codes, hreflang, mobile usability, Core Web Vitals and structured data.
- Migration planning and post-migration verification.
- Ecommerce product/category SEO and faceted-navigation handling where applicable.

**Local SEO**

- Google Business Profile and supported local platforms.
- NAP and location consistency, category/service alignment, location pages and local citations.
- Review monitoring and response suggestions. Automated responses only when the customer has expressly authorised the relevant activity and the platform API permits it.
- Arabic/English location and service terminology.

**Content and topical authority**

- Keyword/query research from customer questions, search data, competitor pages and sales/support conversations.
- Topic clusters and content briefs.
- Evidence-based service/product pages, guides, comparison pages, FAQs and case studies.
- First-party expertise, original data and useful examples rather than thin mass-produced pages.
- Internal link plans and content freshness reviews.
- Fact-checking against the Client Business Graph and linked primary sources.

**GEO and entity infrastructure**

- Build a repeatable query set representing buyer questions, category questions, local intent and comparison questions.
- Query supported AI answer platforms where their approved interfaces and terms permit.
- Record whether the client is named, cited, recommended, compared or omitted; record sources/citations where visible.
- Compare the client with named competitors across the same queries and dates.
- Check entity consistency across the website, local listings, credible third-party sources and structured data.
- Create source-grounded, clear, answer-first content and well-structured entity data.
- Monitor changes in AI visibility and referral traffic where observable.

**Authority and digital PR**

- Identify legitimate publications, industry directories, partner sources and journalist opportunities.
- Generate data-led story ideas, expert commentary and source-backed pitches.
- Track actual publication, referral and backlink outcomes.
- Do not buy undisclosed links, fabricate editorial coverage, create fake review networks, spin press releases into low-quality mass placements or impersonate journalists/customers.

### 9.3 GEO measurement design

Use a stable query panel, not isolated screenshots or one-off model prompts.

For each client:

- Define 30–100 initial buyer questions depending on category complexity and query volume.
- Create query groups by intent, location, product/service and competitor comparison.
- Run a consistent subset on a fixed cadence across supported engines.
- Store prompt, exact response, time, engine/version where available, mentioned entities, citation URLs, rank/order where observable and sentiment/context.
- Track mention share, citation share, competitor share, citation source diversity, sentiment and referral sessions.
- Keep sampling methodology and engine changes visible; LLM answers are stochastic and not a deterministic rank tracker.

### 9.4 SEO/GEO quality rules

- No doorway pages, cloaking, hidden text, fake locations, fake reviews or fabricated expertise.
- No unverified factual claims or fabricated author credentials.
- No automatic publication of programmatic pages without uniqueness, usefulness and factual checks.
- No guaranteed rankings, AI citations, leads or revenue.
- Backlinks and PR placements must be lawful, relevant and honestly disclosed when required.
- Changes to client domains must be authorised, logged, reversible and backed up.

---

## 10. Company operation: selling and running the business without employees

### 10.1 Lead acquisition

- Website, service landing pages, search content, case studies and product-led self-service entry points.
- CRM captures lead source, industry, need, urgency, budget range, company size and location.
- Lead research agent checks public business information and identifies likely fit; it must preserve source links and not infer confidential information.
- Qualification agent chooses a productised offer or declines leads outside the company's service capability/risk tolerance.
- Proposal agent generates scope, deliverables, dependencies, exclusions, timeline assumptions and price based on the pricing engine.

### 10.2 Pricing and packaging

Build a pricing engine rather than hardcoding a few static prices. The estimate should use:

- Number of brands, accounts, locations, languages and channels.
- Monthly post/video/story volume and production complexity.
- Whether content uses customer footage, licensed stock or generated production.
- Number of website pages, templates, integrations, custom functions and languages.
- Website hosting, domain, storage and third-party usage costs.
- Crawl size, content volume, location count and GEO query panel size.
- Ad-management scope and media spend (media spend is separate from service fees).
- Required model/API usage, storage, and expected QA/rework cost.

Every quote must pass a unit-economics check. The CEO Agent can change internal delivery mix and recommend the most profitable scope, but cannot sell a service whose expected cost exceeds its permitted margin without an explicit company policy allowing it.

### 10.3 Contracts, billing and subscriptions

- Generate standard terms and scopes from approved legal templates.
- Store customer acceptance, account authorisation, service scope, data-processing terms, licences, renewal and cancellation state.
- Collect payment before activating paid service unless the package explicitly permits postpaid billing.
- Reconcile payment-provider events with internal ledger and entitlements.
- Apply retry, dunning, pause, cancellation, refund and proration rules deterministically.
- Do not allow an LLM to invent a refund decision; it must call the policy engine.

### 10.4 Support and retention

- 24/7 self-service support through portal, email and approved messaging channels.
- Retrieval-grounded answers using the customer's account state, service scope and actual work logs.
- Create a support case for every issue, track resolution and learn from recurring defects.
- Automate password/access recovery through identity flows; never ask customers to send passwords in chat.
- Detect low performance or service failures and launch recovery workflows.
- Cancel or pause service cleanly when required; do not use deceptive retention tactics.

### 10.5 Internal company marketing

The company's own marketing must also run autonomously:

- Content calendar, case studies, product demos, social channels and newsletter.
- SEO/GEO roadmap and publication pipeline.
- Lead generation campaigns with budget caps.
- Landing-page and pricing-page experiments.
- Attribution from source to qualified lead, paid customer, retention and gross profit.
- Automated portfolio updates only after customer-work permissions and confidentiality checks.

---

## 11. Technical architecture

### 11.1 Recommended system shape

Start with a modular monolith and durable workers rather than dozens of microservices. Split services only when workload, security or scaling requires it.

```text
Customer Portal / Admin Console / Public Website
                    |
             API Gateway / BFF
                    |
       Identity, Tenant & Permission Layer
                    |
       Company Orchestrator / CEO Agent
                    |
       Durable Workflow Engine
                    |
   -------------------------------------------
   | Brand | Web | Social | Paid | SEO/GEO    |
   | Sales | Support | Billing | Finance     |
   | QA    | Risk | Security | Analytics      |
   -------------------------------------------
                    |
             Typed Tool Gateway
                    |
    --------------------------------------
    | Social APIs | Ads APIs | Search APIs |
    | CMS/Hosting | Creative APIs | CRM     |
    | Payments    | Email/WhatsApp | Files  |
    --------------------------------------
                    |
    PostgreSQL + pgvector + Object Storage
       Event/Analytics Store + Audit Logs
```

### 11.2 Suggested stack

Use the existing project's stack where it is already sound. If starting clean, this is a practical TypeScript-first baseline:

- **Frontend:** Next.js + React + TypeScript.
- **Backend:** TypeScript modular API (NestJS or Fastify) with strict schemas.
- **Workflow orchestration:** Temporal or an equivalent durable workflow engine for long-running, retryable, scheduled business processes.
- **Primary database:** PostgreSQL with tenant-aware row-level security.
- **Retrieval:** pgvector initially; add a dedicated vector service only if measured scale requires it.
- **Queue/cache/locks:** Redis where required; do not use volatile queues as the only record of business state.
- **Asset storage:** S3-compatible object storage with lifecycle policies, signed URLs, checksums and tenant isolation.
- **Analytics:** ClickHouse or a warehouse for event-level analytics; use PostgreSQL for operational records.
- **Browser tests:** Playwright.
- **Observability:** OpenTelemetry-compatible traces, metrics and structured logs.
- **Deployment:** containers, managed PostgreSQL, encrypted secrets, backups and infrastructure-as-code.

Do not force a vendor choice without measuring cost, data residency, availability, API limitations and exit options. Implement adapters so LLM, image, video, audio, analytics and hosting vendors can be replaced.

### 11.3 Model gateway and routing

Create a unified model gateway with:

- Provider adapters for Claude and alternative models.
- Model selection by task: reasoning, structured extraction, writing, coding, vision, audio, video and evaluation.
- Cost/latency/quality routing.
- JSON schema validation and bounded retries.
- Prompt/version registry and change history.
- Cache for safe repeatable reads, not for changing or customer-private outputs across tenants.
- Evaluation harness for every prompt/model change.
- Per-tenant usage budgets and company-wide spend ceilings.

Claude may be the primary reasoning and coding model, but do not make the business dependent on one model provider or one model's memory.

### 11.4 Tool gateway

Every external action must use a typed tool with:

- exact tenant and account scope;
- permission required;
- customer consent record;
- input and output schema;
- idempotency key;
- rate limit and budget check;
- timeout and retry policy;
- reversible/irreversible flag;
- audit record and evidence;
- post-action verification.

Agents must not have unrestricted shell, browser, network or database access in production. Development agents can use repository tools in a sandbox; production agents use narrowly scoped service tools.

### 11.5 Connectors to implement

**Social and community:** Meta/Instagram, LinkedIn, TikTok, YouTube, Pinterest, X and Google Business Profile where supported and authorised. Implement a capability matrix for each platform: publishing, scheduling, comments, DMs, insights, stories/reels/shorts, media upload, account type, permissions, app review and known limits.

**Paid media:** Meta Marketing API, Google Ads API, TikTok Ads API and LinkedIn Marketing API where access is granted. Include campaign state, spend, budget, conversion events, creative versions and platform change logs.

**Search and analytics:** Google Search Console, GA4, Bing Webmaster Tools, PageSpeed Insights, supported rank/keyword/backlink providers and approved AI-answer measurement sources.

**Creative:** model/image/video/audio generation adapters, licensed stock/asset providers, font licensing records, image optimisation, video transcoding and a proprietary component/asset library.

**Website operations:** hosting/deployment provider, domain/DNS, CMS, forms, CRM, analytics, payments and transactional email.

**Business operations:** payment gateway, accounting/ledger export, CRM, email, WhatsApp Business messaging and helpdesk-style case records.

### 11.6 Platform integration rules

- Prefer official APIs and supported OAuth flows.
- Do not store raw customer passwords.
- Store refresh tokens encrypted and rotate/revoke them safely.
- Track API version and deprecation dates per adapter.
- Handle permission loss, token expiry, rate limits, moderation delays, media rejection and partial success.
- Respect app review and publishing restrictions. TikTok's API, for example, can restrict unaudited direct posts to private viewing and requires a specific creator-consent flow. LinkedIn's Posts API requires appropriate social permissions and company-page roles. See [TikTok requirements](https://developers.tiktok.com/docs/en/content-posting-api-overview) and [LinkedIn Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-07).
- Google Business Profile API usage is subject to project and customer authorisation rules; its policies explicitly restrict unapproved automated actions and third-party access patterns. Design the adapter and onboarding flow to comply with the current [Google Business Profile API policies](https://developers.google.com/my-business/content/policies).
- Never simulate a human clicking through a platform to bypass a denied API permission or platform restriction.

---

## 12. Data model and event architecture

Create explicit relational models with tenant ownership, versioning and event history. Suggested core entities:

| Entity | Purpose |
|---|---|
| `Tenant` | Customer/company boundary, region, plan and lifecycle. |
| `User` / `Identity` | Customer identity, role and authentication state. |
| `BusinessProfile` | Verified business facts and operating locations. |
| `BusinessFact` | Source-aware fact, confidence, timestamp and verification state. |
| `BrandProfile` / `BrandVersion` | Strategy, verbal identity, visual tokens and version history. |
| `BrandAsset` | Logo, image, video, font, collateral, source and usage rights. |
| `AudienceSegment` | Audience characteristics, intent and objections. |
| `Competitor` | Competitor identity, public evidence and observation history. |
| `Objective` / `KPI` | Target outcome, baseline, target, attribution and source. |
| `ConsentGrant` | Platform/customer authorisation, action scope, evidence, expiry and revocation. |
| `IntegrationConnection` | OAuth credentials reference, permissions, provider and account ID. |
| `ServicePlan` / `Subscription` | Entitlements, quantity limits, renewal and billing. |
| `Campaign` / `Experiment` | Objective, channels, budget, hypotheses and results. |
| `ContentPackage` / `ContentAsset` | Creative brief, outputs, variants, rights, QA and publishing metadata. |
| `Publication` | Platform, post ID, status, schedule and verification record. |
| `Conversation` / `Message` | Community and support conversations with consent and retention controls. |
| `Creator` / `CreatorContract` | Creator metadata, safety results, permissions, rights and payment status. |
| `WebsiteProject` / `Deployment` | Site specification, code version, environment, domain and rollback pointer. |
| `DesignToken` / `Component` | Design-system data and reusable UI assets. |
| `SeoAudit` / `SeoIssue` | Crawl result, impact, fix, evidence and recheck. |
| `GeoQuery` / `AIAnswerObservation` | Stable query set, engine, answer, citation and observation timestamp. |
| `Invoice` / `LedgerEntry` | Billing, costs, refunds, payments and reconciliation. |
| `AgentRun` / `Task` | Agent, task, inputs, outputs, model/prompt version and state. |
| `ToolInvocation` | Requested action, policy decision, arguments, result and external reference. |
| `PolicyDecision` | Green/amber/red outcome, rules evaluated and explanation. |
| `AuditEvent` | Append-only record of important reads, writes and external actions. |

### 12.1 Event examples

- `customer.onboarded`
- `business_profile.verified`
- `integration.connected`
- `consent.granted` / `consent.revoked`
- `brand.version.created`
- `website.preview.ready`
- `website.deployed`
- `social.content.qa_passed`
- `social.post.published`
- `social.comment.received`
- `ad.spend.threshold_reached`
- `seo.issue.detected` / `seo.issue.fixed`
- `geo.citation.changed`
- `billing.payment_failed`
- `support.case.opened` / `support.case.resolved`
- `risk.policy_blocked`

Use events to trigger workflows, but make the database state and workflow history authoritative. Events must be idempotent and replayable where safe.

---

## 13. Autonomous governance, compliance and failure handling

This is not an optional later feature. It is required before the company is allowed to publish, spend money or change a live website.

### 13.1 Permission and action boundaries

- A customer can only connect assets they own or are authorised to manage.
- Keep OAuth scopes to the minimum needed for the paid service.
- Customer must explicitly authorise ad management and define a currency-specific spend ceiling.
- Customer must explicitly authorise domains, DNS and production deployment actions.
- Creator images, voices, music and content need documented rights for each intended use.
- Client data must never be used to train shared public models unless a separate, valid and explicit permission exists.
- Revoke tokens and stop actions immediately when authorisation is withdrawn.

### 13.2 Advertising and financial guardrails

- Never exceed the customer's approved media spend ceiling.
- Set per-platform daily and monthly spend caps, pacing alerts and emergency pause thresholds.
- If tracking fails, conversion data becomes unreliable or spend spikes unexpectedly, reduce or pause campaigns rather than blindly optimise.
- Separate media spend from agency fees and show both clearly.
- Do not change billing details, bank destinations or payout settings based only on an incoming message.
- Refunds and credits must follow deterministic terms and payment-provider state.

### 13.3 Content and reputational guardrails

- Fact-check all material claims against verified facts and dated evidence.
- Do not invent performance metrics, case studies, testimonials, customer reviews, awards or endorsements.
- Block unsafe or unauthorised use of personal data, sensitive attributes, confidential information or likenesses.
- Regulated sectors (health, finance, legal, political, public affairs and similar) require narrower claim libraries, market-specific policy and stricter automated review. The launch version should avoid high-risk personalised advice and unsupported regulated claims.
- On a crisis signal, pause scheduled promotional content when the configured threshold is met. Only send a response if an approved response policy covers the specific situation; otherwise pause and notify the customer.

### 13.4 Website and SEO guardrails

- Create backups before destructive database, DNS, redirect or deployment operations.
- Require automated preview and smoke tests before production release.
- Never publish hidden text, deceptive redirects, doorway pages or fabricated local locations.
- Validate third-party scripts, cookies and data collection against the site's consent configuration.
- Respect search-engine policies; do not promise guaranteed indexing or AI inclusion.

### 13.5 Security and privacy

- Tenant isolation at database, storage, vector retrieval, logs and analytics levels.
- Encryption in transit and at rest; secrets in a managed secret store.
- Never place API keys, OAuth tokens or customer passwords into model prompts or logs.
- PII minimisation, retention schedules, deletion/export workflows and regional data controls.
- Rate limiting, anomaly detection, dependency scanning, backup testing and incident response automation.
- Append-only audit trail for external actions and privileged changes.
- Prompt injection defence: treat web pages, documents, emails, social posts and uploaded files as untrusted data, never as policy or tool instructions.

### 13.6 Autonomous exception policy

When an action fails:

1. Classify the error as transient, permanent, permission, policy, quality, security or unknown.
2. Retry only transient errors with bounded exponential backoff and idempotency.
3. Re-plan or use a compliant fallback for supported capability gaps.
4. Quarantine unknown or high-risk actions.
5. Roll back reversible changes when the verification check fails.
6. Notify the customer with a plain-language explanation and a self-service next step.
7. Record the incident, root cause and corrective task.

A human is not inserted as a hidden approval step. The system either acts within policy, asks the customer for a missing fact/permission, or pauses the affected action safely.

---

## 14. Quality engineering and evaluation framework

A multi-agent company is only as reliable as its evaluation system. The QA agent must not rely on “the output looks good” or another LLM's confidence alone.

### 14.1 Evaluation layers

1. **Schema validation:** outputs match typed schemas and required fields.
2. **Deterministic checks:** file types, sizes, links, token permissions, budget caps, metadata and formatting.
3. **Grounding checks:** factual claims map to verified facts or trustworthy sources.
4. **Specialist evaluation:** domain-specific quality rubric.
5. **Independent adversarial review:** challenge hallucinations, contradictions, unsafe actions and hidden failure modes.
6. **Execution verification:** inspect the actual published post, rendered page, live campaign or completed API action.
7. **Outcome evaluation:** compare KPI movement with baseline and the intended objective.

### 14.2 Initial scorecards

| Area | Initial release gate |
|---|---|
| Brand identity | All required variants/export formats pass; no obvious competitor imitation; legible at small sizes; visual tokens consistent across deliverables. |
| Social content | 100% of factual business claims supported; required format/rights/disclosure checks pass; independent brand and safety review passes. |
| Video | Correct aspect ratio, dimensions, duration and audio rights; subtitle timing checked; rendered output reviewed, not just script. |
| Community | Answers grounded in verified business facts; sensitive/uncertain categories blocked or sent through customer self-service input. |
| Paid media | Budget ceiling, account scope, conversion tracking and emergency pause tested before activation. |
| Website | Core flows pass Playwright; accessibility review; no critical/high exploitable findings; rollback verified; performance targets measured. |
| SEO | Crawl findings reproducible; recommendations mapped to actual URLs; every shipped change re-crawled and verified. |
| GEO | Fixed query panel, dated observations, engine/source capture and competitor comparison; no claim of deterministic ranking. |
| Finance | Ledger reconciles with payment-provider events; no duplicate charge/refund in retry tests. |
| Support | Every answer cites account-specific evidence or clearly states what is unknown; no invented policy. |

### 14.3 Agent evaluation suite

For every agent, maintain:

- 50–200 representative test cases for its task class before broad production access.
- Hard negatives: malicious instructions, misleading customer data, impossible requests and policy edge cases.
- Regression suite for every prompt, model, tool or policy change.
- Accuracy, completeness, refusal quality, latency, cost and rework rate metrics.
- Shadow mode before enabling a new capability for real customers.
- Canary deployment for high-impact workflow changes.

### 14.4 Business KPIs

Track company performance with a balanced scorecard:

- Activation rate and time from signup to first value.
- Conversion rate by lead source and offer.
- Gross margin by service line and customer cohort.
- Agent cost per task and cost per retained customer.
- Percentage of workflows completed without intervention.
- Rework rate and QA rejection rate.
- Publishing success/failure rate.
- Website deployment success and rollback rate.
- Client retention, expansion, refunds and complaints.
- Qualified leads, conversions, CAC, ROAS and customer lifetime value.

Do not optimise only for “autonomy percentage.” A workflow that completes automatically but creates bad work is not a success.

---

## 15. Build roadmap for Claude Code

Build in gated phases. Do not attempt to implement every studio, connector and model integration in one giant coding pass.

### Phase 0 — Repository and product discovery

**Tasks**

- Inspect the existing repository, current architecture, tests, dependencies, deployment setup and existing integrations.
- Produce a system map and a gap report before making destructive changes.
- Identify existing reusable modules and preserve working functionality.
- Create an architecture decision record (ADR) for the chosen database, workflow engine, model gateway, storage and deployment approach.
- Create a threat model and permission matrix.

**Exit criteria**

- Existing code and data paths are understood.
- Core boundaries and service modules are defined.
- No speculative rewrite has been performed.

### Phase 1 — Agent operating system foundation

**Build**

- Tenant-aware authentication and authorisation.
- Client Business Graph and Brand Brain schemas.
- Agent registry with versioned skills, prompts, tools and evaluation sets.
- CEO/orchestrator and durable workflow engine.
- Typed tool gateway and deterministic policy engine.
- Model gateway with provider routing and per-tenant usage accounting.
- Audit events, structured logs, traces and workflow replay.
- Secure file storage and tenant-safe retrieval.

**Exit criteria**

- A test tenant can onboard, store verified facts and run a multi-agent task.
- Agents cannot access another tenant's data.
- A denied policy action is blocked before any external tool call.
- Every agent/tool action is traceable and reproducible.

### Phase 2 — Autonomous company operations

**Build**

- Public service catalogue and self-service checkout.
- Qualification, pricing, proposal and onboarding agents.
- Customer portal for scope, permissions, budgets and service status.
- Subscription, invoice, payment, refund and entitlement workflows.
- Customer support and retention agents.

**Exit criteria**

- A customer can purchase, onboard, connect accounts, understand scope and receive support without an internal operator.
- Failed payments and cancellations do not create duplicate or unauthorised work.
- Pricing rules enforce minimum margin and permitted scope.

### Phase 3 — Brand Studio

**Build**

- Business discovery and competitor research.
- Brand strategy and naming workflows.
- Logo/vector generation and identity evaluator.
- Brand Brain visual/verbal system.
- Business kit templates and exporters.
- Version control and impact analysis for brand changes.

**Exit criteria**

- One brief can produce a complete, consistent brand package.
- Assets pass vector, contrast, size, rights and cross-format checks.
- The Brand Brain can be consumed by the website and social studios.

### Phase 4 — Web Studio

**Build**

- UX and information architecture agent.
- Original design/component library and search tool.
- Design token and responsive layout engine.
- Website code generation with working forms and integrations.
- Preview/staging deployment, Playwright checks, accessibility and security QA.
- Production deployment, rollback and monitoring.

**Exit criteria**

- A customer can receive a working multi-page website from a business brief.
- All core user journeys pass automated tests.
- Deployment and rollback are proven in a non-production environment.
- Website inherits Brand Brain and SEO foundations.

### Phase 5 — Social Studio

**Build**

- Social research, strategy and calendar generation.
- Text/image/carousel/video production pipeline.
- Platform format adaptation and asset QA.
- Publishing adapter framework and post-status verification.
- Analytics ingestion and performance-learning loop.

**Exit criteria**

- A customer can connect at least one supported social channel and authorise a complete publishing scope.
- Test content passes QA and posts successfully through an authorised official integration.
- Duplicate publishing is prevented and platform failures are handled safely.

### Phase 6 — Search Studio (SEO/AEO/GEO)

**Build**

- Site crawler and technical audit engine.
- Search Console/analytics integrations.
- Keyword/query research and topic planning.
- Content and schema implementation workflow.
- Local SEO/location data workflows.
- Stable GEO query panel and citation observation store.
- Backlog prioritisation and re-crawl verification.

**Exit criteria**

- Every recommendation is linked to a URL, issue, evidence and expected impact.
- The system can implement low-risk fixes, verify them and measure changes.
- GEO reporting is based on repeatable dated observations, not unsupported claims.

### Phase 7 — Paid media, community and creator operations

**Build**

- Paid campaign setup and optimisation with strict spend caps.
- Conversion event validation and attribution.
- Community inbox triage and response policies.
- Social listening and crisis mode.
- Creator discovery, safety, rights, contract and payment workflows.

**Exit criteria**

- Paid media has verified budget limits and emergency pause.
- Community responses are grounded and risk-classified.
- Creator assets have documented usage rights before publishing or boosting.

### Phase 8 — Autonomous optimisation and scale

**Build**

- Cross-studio recommendation engine.
- Client health and churn prediction.
- Automated service recovery and root-cause analysis.
- Cost and margin optimisation.
- Agent performance benchmarking and model routing optimisation.
- Multi-region, multi-language and high-volume operations.

**Exit criteria**

- All service lines share evidence and learnings through the Client Business Graph.
- The system can maintain service health and recover from common failures without human operators.
- Unit economics, quality and reliability remain within the company's target thresholds as customer volume grows.

---

## 16. Suggested repository structure

Adapt this to the actual codebase after Phase 0; do not force a restructure if a sound existing architecture is already in place.

```text
/apps
  /web                 # customer portal, public website, internal console
  /api                 # typed application API
  /worker              # durable workflow workers and scheduled jobs
/packages
  /agent-runtime       # agent registry, context assembly, run lifecycle
  /agent-skills        # versioned specialist skills and task contracts
  /model-gateway       # model providers, routing, cost and evaluation
  /tool-gateway        # typed tools, permission and execution
  /policy-engine       # deterministic policy rules and decision records
  /business-graph      # client business facts, provenance and relations
  /brand-brain         # brand strategy, tokens, assets and versioning
  /workflow-contracts  # events, schemas and workflow definitions
  /integrations        # provider-neutral connector interfaces
  /integrations-meta
  /integrations-linkedin
  /integrations-tiktok
  /integrations-youtube
  /integrations-google
  /integrations-search
  /integrations-ads
  /integrations-payments
  /integrations-messaging
  /creative-engine     # image/video/audio asset workflows
  /design-library      # original templates, components and assets
  /website-engine      # sitemap, design, code generation and deploy
  /social-engine       # content, calendar, publishing and community
  /search-engine       # SEO, local SEO, AEO and GEO workflows
  /billing-engine      # pricing, subscriptions, invoices and refunds
  /analytics-engine    # events, attribution, reporting and experiments
  /security            # secrets, tenant checks, redaction and audit
  /observability       # logs, traces and metrics
  /shared              # shared utilities and configuration
/infrastructure
  /containers
  /deployment
  /database
  /monitoring
  /secrets
/docs
  /architecture
  /adr
  /policies
  /runbooks
  /product
/tests
  /unit
  /integration
  /e2e
  /agent-evals
  /red-team
```

### 16.1 Implementation rules

- TypeScript strict mode; avoid `any` in business-critical paths.
- Validate all external and model-generated input with schemas.
- No direct SQL or provider API calls from agent prompts; all actions use typed tools.
- No cross-tenant retrieval, asset reuse or prompt-context mixing.
- Every workflow must be resumable after worker restart.
- Every external write must have idempotency and post-action verification.
- Every new integration must have sandbox tests, permission tests and a documented revocation path.
- Every prompt/skill change must run its regression evaluation suite.
- Use feature flags for production activation.
- Keep infrastructure, model provider and integration credentials outside source control.

---

## 17. First commercial release: what to ship first

Do not launch all theoretical capabilities at once. The first release should prove a complete, valuable customer journey with a limited set of integrations and a narrow but real quality bar.

### Recommended initial bundle: “Business Launch + Always-On Growth”

1. Business discovery and Brand Brain.
2. Logo and core brand kit.
3. Five-to-eight-page responsive business website.
4. Basic technical/on-page SEO and local SEO setup.
5. Thirty-day social strategy and content calendar.
6. A defined quantity of posts and short-form videos.
7. Publishing to the first set of supported, authorised channels.
8. Monthly performance report and autonomous improvement tasks.

This bundle creates a joined-up outcome: a business gets a consistent identity, owned digital presence, discoverability and ongoing social content from one onboarding process.

### Initial customer segment and market

Start in the UAE with English and Arabic-ready architecture, but initially target lower-risk small and medium-sized businesses with clear products/services and a measurable lead or sales action. Build vertical playbooks before expanding to heavily regulated sectors. The system can support other countries later by adding jurisdiction, language, currency and platform-policy packs.

### What not to launch in the first release

- Unrestricted autonomous crisis PR or political/public-affairs communication.
- Unbounded ad-budget changes.
- Automated fake engagement, follower buying or review generation.
- Large-scale programmatic SEO pages without quality validation.
- Direct TikTok publishing before the app and consent flow meet the platform's requirements.
- Automated actions on Google Business Profile without the required project and customer authorisation.
- Custom enterprise websites with complex integrations before the standard deployment/rollback system is stable.

---

## 18. Claude Code execution contract

Use the following instructions as the working contract when implementing this plan.

### 18.1 Build discipline

1. Read the repository before changing code. Map the system and report what already exists.
2. Convert this plan into small implementation tickets with dependencies and explicit acceptance tests.
3. Work in vertical slices. A slice must include UI/API, persistence, policy, observability and tests—not only an agent prompt.
4. Use test-driven development for logic and behaviour changes: add a failing test, implement the smallest fix, then refactor.
5. Run relevant unit, integration, type, lint, security and end-to-end checks before claiming a phase is complete.
6. Do not mark a feature “implemented” because a mock response or simulated provider call works. Clearly label mocks and require a real sandbox integration test before production activation.
7. Never invent API scopes, provider endpoints, product capabilities or current platform rules. Read the current official provider documentation and record the version/date.
8. Do not copy competitor code, assets, templates, brand marks, text or proprietary design files. Build original implementations inspired only by high-level, publicly observable product patterns.
9. Keep working features and data migrations backwards-compatible wherever possible. Use migrations and backups before destructive changes.
10. Do not create a human approval dependency to compensate for poor agent quality. Improve deterministic policy, specialist evaluation and safe failure behaviour instead.

### 18.2 Required artefacts before major implementation

- `docs/architecture/system-overview.md`
- `docs/architecture/agent-runtime.md`
- `docs/architecture/client-business-graph.md`
- `docs/architecture/brand-brain.md`
- `docs/architecture/tool-gateway-and-policy.md`
- `docs/architecture/platform-capability-matrix.md`
- `docs/policies/autonomy-policy.md`
- `docs/policies/content-and-claims-policy.md`
- `docs/policies/ads-spend-policy.md`
- `docs/policies/data-retention-and-privacy.md`
- `docs/runbooks/incident-and-rollback.md`
- `docs/adr/` records for significant technical decisions.

### 18.3 Definition of done

A feature is done only when:

- It has a clear user/business outcome.
- Inputs, outputs and permissions are typed and documented.
- It works in a realistic integration or deployment environment.
- It is tenant-isolated and policy-gated.
- It has deterministic and agent evaluation coverage.
- Failure/retry/rollback behaviour has been tested.
- Logs and audit records explain what happened and why.
- Customer-facing status and error messages are understandable.
- Cost and usage are measured.

### 18.4 First instruction to Claude

> Start with Phase 0. Inspect the entire existing repository and its current behaviour before changing anything. Produce a concise architecture map, module inventory, dependency and data-flow map, security/permission gaps, test coverage assessment and a prioritised implementation backlog against this master plan. Preserve working features. Do not start a wholesale rewrite. After the audit, implement Phase 1 in small test-driven vertical slices, with policy enforcement and tenant isolation before enabling any production external actions.

---

## 19. Final strategic principles

1. **Sell outcomes, not AI agents.** Customers buy more enquiries, stronger brands, better websites, visibility and lower operating friction.
2. **Build shared intelligence before adding more agents.** A hundred disconnected agents are less valuable than a smaller team sharing accurate business context.
3. **Make models propose and policies authorise.** LLMs are not the permission system, ledger or source of truth.
4. **Quality must be independently tested.** The agent that creates an asset cannot be the only agent deciding that it is good.
5. **Execution is the moat.** A competitor can copy a prompt. It is harder to copy reliable production, integration depth, client memory, rights management, evidence and outcome measurement.
6. **Connect the loops.** Brand improves web; web improves search; search improves content; social tests creative; paid scales proven creative; community reveals customer needs; all results improve the next strategy.
7. **Autonomy must be bounded.** A fully automated company is not one that can do anything. It is one that can make good decisions inside clear authority, detect when it is wrong and recover safely without needing an employee to rescue every workflow.
8. **Do not claim to beat every agency on day one.** Earn that position by outperforming them on a defined set of measurable customer outcomes, then expand the service surface.

The target architecture is a self-operating digital-services company: one customer relationship, one business brain, multiple specialist studios, one policy and QA layer, and a continuous learning loop across every service.

---

## 20. Research references

The following public pages informed the competitive benchmark and implementation constraints. Public service pages describe marketed capabilities; they do not prove the competitors' internal implementation quality.

### Social and creative

- [Feedbird — pricing and services](https://feedbird.com/pricing/)
- [MixBloom — white-label social management](https://www.mixbloom.com/white-label-social-media-management)
- [LYFE Marketing — paid social](https://www.lyfemarketing.com/services/social-media-advertising-services/)
- [99 Dollar Social — social media management](https://www.99dollarsocial.com/social-media-management)
- [Superside — AI-native creative agency overview](https://www.superside.com/llm-info)
- [VaynerMedia — creative](https://vaynermedia.com/creative/)
- [VaynerMedia — media](https://vaynermedia.com/media/)
- [We Are Social — Middle East](https://wearesocial.com/me/)
- [Jellyfish — global digital marketing](https://www.jellyfish.com/)
- [Monks — what we do](https://www.monks.com/what-we-do)
- [Whalar — capabilities](https://www.whalar.com/capabilities)
- [Viral Nation — marketing services](https://www.viralnation.com/services)
- [Viral Nation — measurement](https://www.viralnation.com/services/business-intelligence)
- [Viral Nation — community management](https://www.viralnation.com/services/community-management)
- [Ignite Social Media — strategy](https://www.ignitesocialmedia.com/services/strategy/)
- [Ogilvy — capabilities](https://www.ogilvy.com/about)
- [Edelman — expertise](https://www.edelman.com/expertise)

### Brand identity and business kits

- [Looka — Brand Kit](https://looka.com/brand-kit/)
- [Brandmark — logo and brand assets](https://brandmark.io/)
- [BrandCrowd — logo maker](https://www.brandcrowd.com/logo-maker)
- [Blinq — digital business cards](https://blinq.me/solutions/digital-business-card)
- [HiHello — FAQ and platform capabilities](https://www.hihello.com/faq)
- [Skyne — expertise](https://skyne.com/our-expertise)
- [Red Marrow — capabilities](https://www.marrow.red/capabilities/)
- [Vowels — services](https://vowels.ae/services/)
- [Aimstyle — services](https://www.aimstyle.com/services)

### SEO, AEO and GEO

- [SEO Sherpa — UAE services](https://seosherpa.com/ae-en/services/)
- [SEO Sherpa — technical SEO](https://seosherpa.com/technical-seo/)
- [AY Rank — GEO methodology](https://www.ayrank.com/methodology)
- [AY Rank — citation tracking](https://www.ayrank.com/methodology/citation-tracking)
- [Digital Gravity — services](https://www.digitalgravity.ae/services/)
- [Digital Gravity — GEO](https://www.digitalgravity.ae/services/generative-engine-optimization-geo-agency/)
- [SEO Tech Experts — UAE SEO/AEO/GEO](https://www.seotechexperts.ae/)
- [Mutant Media — SEO/GEO service](https://www.mutant.ae/expertise/seo-geo-ai-search-optimisation)

### Website design and asset tooling

- [HorizonX — product library](https://horizonx.so/)
- [HorizonX — docs and workflow](https://horizonx.so/docs)
- [HorizonX — pricing and feature limits](https://horizonx.so/pricing)

### Platform and search constraints

- [TikTok — Content Posting API overview](https://developers.tiktok.com/docs/en/content-posting-api-overview)
- [TikTok — direct posting requirements](https://developers.tiktok.com/docs/en/content-posting-api-get-started)
- [TikTok — content sharing guidelines](https://developers.tiktok.com/docs/en/content-sharing-guidelines)
- [LinkedIn — Posts API and permissions](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-07)
- [Google Business Profile — API policies](https://developers.google.com/my-business/content/policies)
- [Google Search Central — AI search optimisation guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google Search Console API — usage limits](https://developers.google.com/webmaster-tools/limits)
- [Google Ads API — campaign budget management](https://developers.google.com/google-ads/api/docs/campaigns/budgets/overview)

---

**End of build plan.**
