# Questions (F4, engineering): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Level: basic, senior or expert. Q23 to Q32 are in f4-questions-2.md.
Files are under skills/web-developer/library/f4/ unless stated.

### Q1
Level: basic. Which CSS feature lets a later layer win whatever the
selector's specificity, and where must the order be declared?

Expected: Cascade layers (`@layer`); declare the order once, first in
  the entry file, before anything else loads.

File: modern-css.md


### Q2
Level: basic. Why does `container-type: inline-size` on a card wrapper
sometimes collapse it to zero width?

Expected: Inline-size containment stops the box sizing from its
  children on that axis; give it a width from the layout.

File: modern-css.md


### Q3
Level: senior. A selector list contains `:has()` and one branch the
browser cannot parse. What happens and what is the fix?

Expected: The whole rule fails (the argument is not forgiving); keep
  `:has()` selectors in their own rule.

File: modern-css.md


### Q4
Level: basic. Which three tsconfig flags does the pack set beyond a
loose start, and what does the second one catch?

Expected: `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`;
  the second adds `undefined` to indexed reads, so a CMS lookup like
  `prices["x"].toFixed()` fails to compile.

File: typescript-for-sites.md


### Q5
Level: senior. Why is `fetch(...).json() as Order` not a safe type, and
what replaces it?

Expected: The annotation is a promise, not a proof; parse unknown data
  with a schema (Zod or Valibot) at the edge, infer the type from it.

File: typescript-for-sites.md


### Q6
Level: senior. A Next.js page needs one button with state inside a
large layout. Where does `'use client'` go?

Expected: At the button's leaf component, not on the layout; everything
  below the directive ships to the browser.

File: react-and-nextjs.md


### Q7
Level: expert. A Server Function marked `'use server'` receives an order
id from a form. What must it do before acting?

Expected: It is a public endpoint: check authentication and
  authorisation inside it, validate arguments with a schema, never
  trust captured page values, and return only needed fields.

File: react-and-nextjs.md


### Q8
Level: senior. When is an Effect the wrong tool in React?

Expected: When no external system is involved: derive values in
  render, run user-caused work in the event handler.

File: react-and-nextjs.md


### Q9
Level: senior. Which Astro client directive for a map below the fold,
and why avoid `client:only` for content?

Expected: `client:visible`; `client:only` skips server render, so it
  adds layout shift and hides content from crawlers.

File: astro-and-svelte.md


### Q10
Level: expert. In Svelte 5, why can a library that compares by identity
misbehave with `$state` objects, and what is the remedy?

Expected: `$state` arrays and plain objects become deep proxies; use
  `$state.snapshot` before handing data to such code.

File: astro-and-svelte.md


### Q11
Level: basic. In Vite, which prefix exposes a variable to browser code,
and how do you prove a secret did not ship?

Expected: `VITE_`; grep `dist/` for the secret value before launch.

File: build-tools.md


### Q12
Level: senior. Why `npm ci` in CI rather than `npm install`?

Expected: It needs a lock file, errors if package.json and the lock
  disagree, never writes either, and removes `node_modules` first.

File: build-tools.md


### Q13
Level: senior. Name two GitHub Actions hardening rules from the pack.

Expected: Least-privilege `permissions` (read-only default); pin
  third-party actions to a full commit SHA; never check out untrusted
  PR code under `pull_request_target`.

File: testing-and-ci.md


### Q14
Level: expert. Visual regression flakes between a laptop and CI. Why,
and what are the three controls?

Expected: Baselines are per browser and platform; generate and compare
  in the same image or runner, mask dynamic regions, use
  `maxDiffPixels` or `threshold` rather than zero.

File: testing-and-ci.md


### Q15
Level: basic. How many sections can a Shopify JSON template render, and
how many blocks per section?

Expected: Up to 25 sections, each with up to 50 blocks.

File: shopify-liquid-hydrogen.md


### Q16
Level: expert. Which Shopify API is not rate limited for buyer traffic,
and how is the Admin API limited?

Expected: The Storefront API buyer traffic is not rate limited; the
  Admin API is limited by calculated query cost against a bucket.

File: shopify-liquid-hydrogen.md


### Q17
Level: senior. In WordPress, why is a nonce not authentication, and
what is its real lifetime with the default 24 hours?

Expected: It only guards against forged requests; WordPress accepts
  two ticks, so the real lifetime is 12 to 24 hours.

File: wordpress-theme-code.md


### Q18
Level: basic. Name the escaping function for text in an element and in
a link.

Expected: `esc_html()` for an element; `esc_url()` for a link; escape
  late, at output.

File: wordpress-theme-code.md


### Q19
Level: senior. Field-level against document-level localisation for
Arabic and English in a CMS: when each?

Expected: Field-level when pages mirror each other (services, offers);
  document-level when Arabic pages are written, not translated (a blog).

File: headless-cms-modelling.md


### Q20
Level: expert. A webhook handler does the work then replies in 15
seconds and the provider retries. What goes wrong and what is the
design?

Expected: Work runs twice. Verify, store by unique event id, return 2xx
  fast, process later; a duplicate id returns 200 and does nothing.

File: api-and-webhooks.md


### Q21
Level: expert. Why does HMAC verification fail after your framework
parses the JSON body?

Expected: The signature covers the raw bytes; re-serialising changes
  spacing and bytes. Verify the raw body, compare in constant time,
  reject stale timestamps.

File: api-and-webhooks.md


### Q22
Level: expert. What does the IETF Idempotency-Key draft say a resource
returns when a key is reused with a different payload?

Expected: HTTP 422. It is a draft, so wording may move.

File: api-and-webhooks.md
