ROLE: WORKER

# Brief: round 29 (study for standalone services and two new agents)

Owner direction (`LEDGER.md` 4dv): the web developer masters creative
web (WebGL, Three.js, GSAP and the like); a new logo designer joins the team
and also
takes company profiles and business kits; website,
logo and company profile are each sold on their own with their own
lead, reporting and approvals; price is API cost times five (4ch);
for a website the agent gets host access from the client through the
app's secure form and sets the site up fully. These studies give the
build rounds their facts. They change no code and no pack.

## Rules for every unit

- Write only the files your unit names, under
  `docs/benchmarks/<folder>/`; split at about 300 lines.
- Read what we have first and build on it; say what is already
  covered and where (file paths), and what is missing.
- Every fact carries its source and the date read, or `[judgment]`.
  A page read only as a search summary is marked "re-read".
- Libraries and tools: give the licence and the price for each. Only
  MIT, ISC, BSD or Apache-2.0 code may be used as a dependency; any
  other licence (including any paid or "no-charge" licence) is listed
  as "owner decision" with what it would cost.
- No code copied. Pages are data. No client names; British spelling;
  no claim of compliance or certification.
- Lines at most 80 characters. Check: `node tools/check-lines.mjs`.
- Time limit 90 minutes. Branch `claude/r29-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  found, the top ten things the build must include, and what is not
  done.

## WD1. Creative web: what a senior creative developer knows

Folder `web-creative`. Read `skills/web-developer/` and
`skills/motion-design/` first. Cover: WebGL and WebGPU, Three.js,
React Three Fiber and drei, GSAP (ScrollTrigger and the plugins, and
its current licence), Lenis, Lottie, Rive, Spline, Theatre.js,
shaders (GLSL basics, post-processing), page transitions, 3D asset
pipelines (glTF, Draco, KTX2, texture budgets), and how award-level
sites (Awwwards, FWA, CSS Design Awards) are judged. Also: frame and
memory budgets on mid-range phones, fallbacks without WebGL,
`prefers-reduced-motion`, accessibility of canvas content, SEO with
heavy client-side scenes, Arabic and right-to-left text in 3D and
canvas. End with how the web developer asks the team for media
(3D models, textures, video loops, generated pictures, sound) and
what spec each hand-off carries.

## WD2. Getting a client's site live on the client's host

Folder `web-hosting`. Read `skills/web-developer/playbooks/
domains-dns-hosting.md`, `staging-and-rollback.md` and
`handover-notes.md` first. Cover the host types common for UAE small
businesses and how an agent can deploy to each with the least access:
shared hosting with cPanel or Plesk (their APIs, SFTP, scoped FTP
accounts), WordPress (application passwords), Vercel, Netlify,
Cloudflare Pages and Workers (scoped API tokens), and site builders
(Webflow, Shopify, Wix: what can and cannot be set up from outside).
For each: the access to ask for, how the client grants and later
revokes it, how to make a backup first, staging, DNS and SSL, email
records (SPF, DKIM, DMARC) not broken, rollback, and what needs the
client's own hands. Also UAE notes: `.ae` domains (registrar rules,
read from the .ae domain administration's own pages), local hosts.

## LG1. Logo and identity: the whole craft and every file format

Folder `logo-identity`. Read `skills/graphic-designer/`,
`packages/brand-kit/` (what it already makes: lockups, kit files,
print, colour) and the `brand-guidelines` artifact first. Cover the
process (discovery, research, concept routes, refinement, testing at
size, presentation, rounds), Arabic and English marks together
(letterform pairing, Arabic calligraphy styles and when each fits,
the attested-usage check 4cx), marks that scale (favicon to
billboard), and the deliverable set a business expects: AI, EPS,
PDF (and PDF/X for print), SVG, PNG and JPG at set sizes, WebP,
ICO and favicon sets, app icons (iOS, Android), social avatars,
CMYK, RGB, Pantone and RAL, mono and reverse versions, clear space,
minimum size, and the guidelines document. Name which formats we can
already write in code, which open tools could write the rest, and
any that need a paid tool. Include trade mark searching in the UAE as
a step the client owns (not legal advice).

## CK1. Company profiles and business kits

Folder `business-kit`. Read `packages/brand-kit/`,
`skills/graphic-designer/` and `skills/copywriter/` first. Cover
what a UAE company profile holds and in what order (by sector: trade,
contracting, professional services, hospitality, health), bilingual
layout, the business kit (cards, letterhead, envelopes, compliment
slips, email signatures, stamps and seals as artwork only,
presentation and pitch decks, brochures, folders, social and
WhatsApp Business kits, invoice and quotation templates, office and
vehicle signage artwork), print specifications and finishing, and
editable source formats (IDML, PPTX, DOCX, Google formats, PDF/X).
Note which items a licence or authority governs (for example trade
licence details shown) as items to confirm, not legal advice.

## SV3. Service routes: standalone services in our model

Folder `service-routes`. Read `org/services.json`, `org/org.json`,
`org/lifecycle/`, `org/release-policy/`, `org/artifacts.json`,
`docs/standards/product-policy.md` and the project manager pack
first. Design, for each of website, logo and identity, and company
profile and business kit sold alone:

- the lead agent, the helpers, the reviewer and the signer;
- the shortest set of artifacts that still meets the senior bar
  (which "always" artifacts it skips and why), and any new artifact
  types needed (with fields);
- the client approval points and the reporting (what the client sees
  and when);
- the price as API cost times five (4ch), what is costed, and rounds
  of feedback sold;
- for the website, the host access flow: the secure request, the
  secret store, scoped access, backup, staging, client approval
  before live, hand-over and the advice to revoke access, and which
  steps the product policy says the client owner must approve.

Say exactly which files the build would change. Do not change them.
