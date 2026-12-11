# Cost audit: what we pay for and what we can build (LEDGER 4eh)

Unit CA1, round 35. Read-only audit: no code change, no sign-up, no
paid call. Sources: `packages/*/src`, `apps/web`, `skills/*/tools.md`,
`LEDGER.md`, and the price tables in `packages/media-gen/src/prices-*.ts`
and `packages/public-provider/src/endpoints.ts` (read by earlier
units on 2026-12-06 to 2026-12-11; not re-read here).

## How to read the estimates

Every money figure is an **estimate**, not a bill. Basis for one
client in one month (fictional, a mid package):

- 12 short films of 10 s (120 s of film), 40 still pictures,
  4 voice-overs of about 450 characters, 2 minutes of music;
- 30 public-figure reads of about 3 credits each;
- 6 Blender edits of 10 minutes each;
- first-shot waste at the 10% the aim allows (4eb), added to film.

Totals are for **10 clients**. Prices move; each line names where its
price came from. A line marked "not read" means no price page was read
in this task, so its figure is a planning range only and must be
re-read before it is used (the costing analyst's rule: a cached price
is not the rate).

## The inventory

- 1. **Anthropic (Claude)**: the 26 agents; charged per token; about USD 150
  (see 1) at 10 clients a month; verdict: keep.
- 2. **Film models (Higgsfield, fal, BytePlus, Google)**: film; charged per
  second / credit / token; about USD 400 at 10 clients a month; verdict: keep.
- 3. **Picture models (Nano Banana, GPT image, Seedream)**: stills; charged
  per image / token; about USD 15 at 10 clients a month; verdict: keep.
- 4. **ElevenLabs speech, music, sound**: voice, music; charged per character
  / minute; about USD 5 at 10 clients a month; verdict: keep.
- 5. **ElevenLabs Scribe and Gemini transcribe**: captions, checks; charged
  per hour / token; under USD 5 at 10 clients a month; verdict: replace.
- 6. **Sync (lip sync)**: dubbed films; charged per output frame; about USD 10
  (if used) at 10 clients a month; verdict: replace.
- 7. **fal Bria matte, fal SeedVR upscale**: cut-outs, upscale; charged per
  picture / second; under USD 10 at 10 clients a month; verdict: replace.
- 8. **RunPod**: Blender edits, matte, own models; charged per second of GPU;
  about USD 10 at 10 clients a month; verdict: keep.
- 9. **ScrapeCreators (`public_read`)**: rivals' public figures; charged per
  credit; about USD 2 at 10 clients a month; verdict: free route first.
- 10. **Firecrawl (route to ScrapeCreators)**: doubles the call; charged per
  page; not read at 10 clients a month; verdict: replace.
- 11. **Telr, Stripe**: client payments; charged percent of takings; about 3%
  of revenue at 10 clients a month; verdict: keep.
- 12. **Mailgun**: client email sending; charged per message / plan; not read;
  plan range USD 15 to 40 at 10 clients a month; verdict: keep.
- 13. **HubSpot, Mailchimp, Klaviyo**: the client's own CRM; charged the
  client's plan; about USD 0 to us at 10 clients a month; verdict: keep.
- 14. **Vercel, Netlify**: client site hosting; charged per plan; not read at
  10 clients a month; verdict: free route.
- 15. **Cloudflare (DNS, Workers)**: DNS, relays; charged free tier / per
  request; about USD 0 to 5 at 10 clients a month; verdict: keep.
- 16. **Domain registrar**: client domains; charged at cost; about passed to
  client at 10 clients a month; verdict: keep.
- 17. **Design suites (Canva, Figma, Adobe, Envato)**: recommended in packs;
  charged per seat; about USD 0 if never bought at 10 clients a month;
  verdict: replace.
- 18. **Resolve Studio, Topaz, stock and music libraries**: editing, upscale;
  charged licence; about USD 0 today at 10 clients a month; verdict: replace.
- 19. **Google data APIs (GA4, Search Console, YouTube, Business Profile,
  PageSpeed)**: reading the client's data; charged free quota; about USD 0 at
  10 clients a month; verdict: keep (free).
- 20. **Google Places, Maps**: place look-ups; charged per request after free
  quota; under USD 5 at 10 clients a month; verdict: free route.
- 21. **Meta, TikTok, LinkedIn, X, Snap, Pinterest, WhatsApp**: publish, read
  own data; charged free (X and WhatsApp have usage fees); not read at 10
  clients a month; verdict: keep.
- 22. **Postgres host, object store**: the store; charged per plan; not read
  at 10 clients a month; verdict: keep.

## Lines that need more than a row

**1. Anthropic.** Agents run on the session's own access until
launch (4bu, 4eg), then the app's own key. Basis: about 3 million
input and 0.4 million output tokens a client a month at a mid-tier
list price of USD 3 and USD 15 per million (model prices not re-read
here). Keep: a model we cannot build. Saving is by sending less, not
by a weaker model: caching, shorter packs per call, and the free
checks before any call. Check the route in the first-shot report.

**2. Film.** The largest line. Seedance 2.0 on fal is listed at USD
0.30 a second in `prices-fal.ts`; 120 s a client at that rate is
about USD 36, so 10 clients are about USD 360, and 10% waste brings it
near USD 400. Higgsfield, fal and BytePlus can serve the **same
model**; where they do, take the cheapest route for that same model
(same output, so never weaker, 4eb). That is a routing rule in the
route table, not a replacement. Keep.

**3. Pictures.** At USD 0.03 to 0.04 a still, 400 stills are about
USD 12 to 16. Keep.

**4. ElevenLabs.** USD 0.08 per 1,000 characters (`eleven_v4`) and
USD 0.15 per music minute (`prices-eleven.ts`): about USD 0.45 a
client. Voice is the tool the Arabic voice pack depends on. Keep.

## Replace: units a worker could take

Licences: MIT, ISC, BSD or Apache-2.0 only. A tool under another
licence (GPL, LGPL, MPL, non-commercial) may be called as a separate
program the way Blender and FFmpeg already are, but is never linked
into our code. Each unit passes the quality test or it is not
shipped (4eb): the paid route stays until it does.

### R1. Speech to text (line 5)

Today Scribe v3 (USD 0.20 an hour in `prices-stt.ts`) and a Gemini
transcribe row. **Replace with** `faster-whisper` (MIT) running
Whisper large-v3 (MIT) on CPU or a RunPod GPU. Unit: add a
`stt-whisper` adapter beside `stt-scribe.ts` behind the same type,
with the same word timings. Quality test: on 60 clips (20 Gulf
Arabic, 20 Modern Standard Arabic, 20 English, 30 to 90 s each,
fictional scripts read by the team), word error rate is no worse
than Scribe's, and word-timing error is under 80 ms at the 90th
percentile. If Arabic is worse, the adapter ships for English only
and Scribe stays for Arabic. Saving is small (under USD 5); the gain
is no per-call price and no data leaving.

### R2. Lip sync (line 6)

Today Sync (`prices-sync.ts`, per output frame). **Replace with**
LatentSync (Apache-2.0) on RunPod through the existing
`edit-remote` stage. Unit: a `sync-latent` route in the route table
with the same call shape as `sync-call.ts`. Quality test: 20 clips,
blind comparison by the quality reviewer against the paid output on
mouth sync, teeth and lip detail, identity kept, no flicker; the own
route must tie or win on 18 of 20, and the sync-confidence score
(LSE-D) must be no worse. Below that, Sync stays.

### R3. Cut-outs and upscale (line 7)

`matte-local.ts` and `matte-runpod.ts` already cut stills on our CPU
and films on RunPod, so fal Bria (USD 0.018 a picture) is a
fallback only. Unit: confirm the local matte model is MIT-licensed
(BiRefNet is) and not a non-commercial one; if any shipped weights
are non-commercial, swap them. For upscale (`fal-ai/seedvr`) run
SeedVR2 (Apache-2.0) on RunPod. Quality test: on 30 stills with hair,
glass and fine type, edge error (mean absolute matte error against a
hand-cut reference) is no worse than Bria; upscale is judged blind
against the paid result on 20 clips.

### R4. Firecrawl route for public reads (line 10)

`public-provider` notes that a route through Firecrawl doubles the
call (`endpoints.ts`). Unit: call ScrapeCreators directly where its
key is set (the proxy already holds it for `api.scrapecreators.com`),
drop the Firecrawl hop, keep it only if a direct call is refused.
Quality test: the same 20 reads return the same fields and the same
row count, at half the credits.

### R5. Design suites (line 17)

The packs name Canva, Figma and Adobe as tools "unless the client
supplies the account". Unit: make that rule explicit in each tool
file, and build what the agency needs from our own packages:
`brand-kit` (SVG, PDF/X, EPS, favicon), `business-kit` plus TP1's
IDML writer for templates, `web-capture` for references. Open
libraries: `pdf-lib` (MIT), `opentype.js` (MIT), `fontkit` (MIT),
`harfbuzzjs` (MIT) for Arabic shaping, `sharp` (Apache-2.0). Quality
test: for the five print templates, a prepress check (bleed, safe
area, CMYK, embedded fonts, Arabic shaping and joined letters) passes
and the quality reviewer scores the same as the paid-tool reference.

### R6. Editing and finishing licences (line 18)

Already in progress (4bv): Blender and FFmpeg run as separate
programs; Resolve Studio and Adobe are not bought. Unit: close the
gaps still pointing at paid tools, namely Topaz-style upscale (use
R3), stock music (use ElevenLabs music and the sound pack), and
licensed stock footage (use generation). Quality test: the film
editor's finish checklist passes on 5 finished films with no step
marked "needs a paid tool".

## Official free routes

**9 / OF1. Public figures.** Where the client has connected its
Instagram business account, Instagram business discovery and the
Meta Ad Library give rivals' figures and ads; YouTube public
statistics come from the YouTube Data API (free quota). Use
ScrapeCreators only where no official route has the figure (TikTok).
Terms and limits are cited by OF1. Quality test: the row names its
source, and a sample of 20 figures equals the platform's own page.

**14. Client hosting.** The site-deploy adapters call Vercel and
Netlify. Vercel's Hobby plan bars commercial use, so a paid client
site needs a paid plan or a different host. Free route: Cloudflare
Pages (free tier, commercial use allowed) through the Cloudflare
adapter we already call for DNS. Unit: a `cloudflare-pages` adapter
beside the others. Quality test: a deployed test site matches the
staging build byte for byte, serves over TLS, and a rollback works.

**20. Places.** One Places text search per new client (free monthly
quota) is the use; keep the call count in the cost log and stay under
quota. No unit needed.

## Keep, and why

- **Models (1 to 4, 8):** image, film, voice, music generation and the
  agents themselves cannot be built (4eh). RunPod is how we run our
  own open models; its cost is per second and stops after each job.
- **Payments (11):** a licensed processor is not software we can
  write. Telr is the UAE route; Stripe is the card route. The fee is
  a share of the client's payment, so it scales with revenue only.
- **Email sending (12):** deliverability is a reputation service. A
  self-run sender (for example Postal, MIT) would need warm-up and
  monitoring and risks inbox placement, so by 4eb it is not a saving
  until a test proves placement equal. Revisit at 50 clients.
- **Client tools (13, 19, 21):** the client's own accounts and the
  platforms' free official APIs. We pay nothing.

## What to do first

1. R4 (drop the Firecrawl hop): small, safe, halves a line.
2. Route rule: cheapest route for the same model (line 2). The
   largest real saving, with no quality change.
3. R3 licence check for the matte weights (a risk, not a saving).
4. R1, R2, R5 as quality tests allow; R6 closes as they land.
5. Re-read every "not read" price before a decision rests on it.

## Not done

No price page was opened in this audit. Figures marked "not read" and
the Anthropic token basis are planning ranges. Nothing was bought,
signed up for or called.
