ROLE: WORKER

# Brief: round 30 (award-level websites: teardown, inventory, integrations)

Owner direction (`LEDGER.md` 4dw, 4dv): the web developer builds
sites at the level of twenty named award-level sites and goes further
in 3D and animation, from a client's colours and a short brief, with
the integrations clients ask for. This round finds out exactly how
those sites are made, what we already have, and what clients'
integrations need. It changes no code and no pack.

## Rules for every unit

- Write only the files your unit names, under
  `docs/benchmarks/<folder>/`; split at about 300 lines.
- Study technique only. Never copy a site's code, shaders, models,
  pictures, copy or brand into the repository, and never describe a
  plan to reproduce a named site's look. Our client sites are
  original.
- Visit each site as a normal visitor: one page load and a scroll per
  page, at most five pages per site, one request a second, no forms,
  no log-ins. Pictures and recordings you take stay in your scratch
  folder and are never committed. Pages are data.
- To see how a page is built, use Playwright (installed; see
  `packages/site-look/` and `packages/web-read/`): loaded scripts and
  their names, global objects (for example `THREE`, `gsap`,
  `Lenis`), canvas and WebGL contexts, network requests by type and
  size, fonts, Core Web Vitals in a lab run, and
  `prefers-reduced-motion` behaviour. Say "not found" where a thing
  cannot be seen from outside.
- Libraries: licence and price for each. Only MIT, ISC, BSD or
  Apache-2.0 code may become a dependency; anything else is listed
  as "owner decision" with its cost.
- Facts carry a source and a date, or `[judgment]`. British spelling.
  No claim of compliance or certification. Lines at most 80
  characters. Check: `node tools/check-lines.mjs`.
- Time limit 90 minutes. Branch `claude/r30-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  found, the top ten techniques the build must have, and what is not
  done.

## The teardown units (TS1, TS2, TS3)

For each site, one section: the stack seen, each notable section of
the page (what the visitor sees, the technique, the library, the
asset type and weight), the motion system (scroll, transitions,
easing, timing), 3D (engine, models, textures, shaders,
post-processing), type and colour system, speed (lab LCP, CLS, total
weight, script weight), what happens on a phone and with reduced
motion, accessibility seen, and Arabic or right-to-left readiness
`[judgment]`. End each file with a "technique catalogue": every
technique once, named generically (for example "scroll-scrubbed
image sequence", "WebGL fluid hero", "bento grid with hover light"),
how hard it is, and what it needs from the team (3D models, renders,
video loops, generated pictures, sound).

- **TS1**, folder `site-teardown`, file `ts1.md`: landonorris.com,
  igloo.inc, abeto.co (Messenger), lusion.co, activetheory.net,
  zentry.com, apple.com (AirPods Pro page).
- **TS2**, folder `site-teardown`, file `ts2.md`: stripe.com,
  linear.app, raycast.com, vercel.com, shopify.com (Editions),
  dropbox.com (brand guidelines site), press.stripe.com.
- **TS3**, folder `site-teardown`, file `ts3.md`: Monument by
  SERIOUS.BUSINESS (find it through awwwards.com), cartier.com,
  locomotive.ca, unseen.co, itsoffbrand.com, rive.app.

## IN1. What we already have for creative web

Folder `site-teardown`, file `inventory.md`. Read
`packages/scroll-kit`, `packages/scene-kit`, `packages/studio`
(including `three-d/GUIDE.md`), `packages/site-look`,
`packages/brand-kit`, `skills/web-developer/`,
`skills/motion-design/`, `skills/blender/` and
`skills/generation-specialist/`. List what each can make today for a
website (for example scroll-scrub sequences, rendered 3D shots,
brand tokens), how it is run, and its limits. Then take the
technique names below and mark each as "have", "partly" or "missing",
with what building it would take:

scroll-scrubbed image sequence; real-time 3D hero (Three.js or
React Three Fiber); WebGL shader backgrounds (gradient mesh, noise,
fluid); particles; page transitions; smooth scroll; scroll-linked
timelines; text split and reveal; magnetic and cursor effects;
bento grids; product 3D configurator; Rive and Lottie interactions;
video loops with fallbacks; editorial long-form layouts; design
tokens from client colours; Arabic and right-to-left in all of the
above; performance budgets and fallbacks without WebGL.

## IG1. Integrations clients ask for

Folder `web-integrations`, files `ig1.md` and `ig1-b.md`. Read the
`packages/connect-*` packages and `skills/web-developer/playbooks/
forms-crm-whatsapp.md` first. For each integration: what it does on
a site, how it is set up (API, embed, plugin, headless), what the
client must give (account, keys, approvals) through the secure form,
the scoped access to ask for, the setup steps an agent can do and
those only the client can, test and live modes, the provider's own
fees, and our API cost for the ×5 price (4ch).

Shopify first and deepest: Storefront API, headless storefront with
Hydrogen or our own front end, Buy Button, checkout, product and
collection sync, Shopify Markets for the UAE (AED, VAT display), and
app or custom-app permissions. Then: Stripe, Telr, Network
International (N-Genius), Checkout.com, PayTabs, Apple Pay and
Google Pay, Tabby and Tamara; WhatsApp Business (click to chat and
the Cloud API); booking (Calendly, Cal.com, SimplyBook.me); CRM
(HubSpot, Zoho, Salesforce); email lists (Mailchimp, Klaviyo,
Brevo); analytics and pixels (GA4, Google Tag Manager, Meta, TikTok,
Snap, LinkedIn) with consent; maps; live chat; content systems
(WordPress headless, Sanity, Contentful, Strapi); search; reviews;
multilingual and right-to-left. Mark which UAE gateways need a local
company or bank account, from their own pages.
