# Picture audit of client-facing outputs (LEDGER 4ns, 4nh)

Every output the code renders for a client, shown for made-up UAE
businesses (a tea house, a contractor, a bakery, a dentist, a law firm,
a perfume house, a roastery). Pictures are JPEG, at most about 400 KB,
in `shots/`. No paid calls. The graded audit is not pushed.

## What was rendered (`shots/`)

| Prefix | Output | Source |
| --- | --- | --- |
| `app-*` | client app: sign-in, sign-up, client home (English and Arabic), chat, orders, plan, set-up, figures, questions, waiting, piece approval, invoices, checkout | `apps/web` |
| `site-cafe/clinic/law/gpu/scroll-*` | the five sample sites, phone and desktop | `packages/proof-*` |
| `brand-*` | brand guide, logo, social avatar and covers, app icon | `packages/brand-kit` |
| `card-*`, `profile-*`, `letterhead-*`, `deck-*` | business card, company profile, letterhead, deck (title slide) | `packages/business-kit` |
| `card-page-*`, `email-signature-*` | tap-to-share card page, email signature | `packages/business-kit` |
| `form-*` | quotation, invoice, certificate, letter, English and Arabic | `packages/business-kit` |
| `email-*` | campaign email, English and Arabic | `packages/email-build` |
| `run-page-*`, `run-client-page-*` | the run report and the client's view of it | `packages/pilot` |
| `guide-domain-ar-*` | the domain-connect guide | `lab/w-domain-connect` |
| `social-*` | motion templates: kinetic type, end card, logo reveal, lower third (a frame) | `packages/motion-html` |

Not found in code: a help widget, a proposal renderer (the "agency
recommendation" is a section of the run page), a code-made social post
or story picture template (only the motion templates above and the
brand kit's avatars and covers).

## Re-render

```
pnpm install --frozen-lockfile
# the web app needs playwright inside node_modules (copy it from the
# machine's global one), then:
cd apps/web
npx tsx scripts/make-demo-run.ts $W/run
for s in add-pieces add-figures add-returned; do
  npx tsx scripts/$s.ts $W/run; done
NODE_OPTIONS="--import tsx" MARKETING_RUN_FOLDER=$W/run \
  MARKETING_DEV_SIGNIN=1 MARKETING_BASE_PATH= npx next dev -p 4511 &
cd ../..
node lab/w-visual-audit/shoot-app.mjs http://localhost:4511 shots
# sample sites: `npx tsx scripts/build.ts` in each packages/proof-*
node lab/w-visual-audit/shoot-sites.mjs shots
# files: kits, forms, emails, run page (copy the run folder first and
# delete host/LOCK in the copy; build its page with pilot's buildPage)
node --import tsx lab/w-visual-audit/make-files.mjs $W/work
node lab/w-visual-audit/shoot-files.mjs $W/work shots $W/run2/page
node --import tsx lab/w-visual-audit/make-motion.mjs $W/mo
node lab/w-visual-audit/shoot-one.mjs <file> <name> shots
```

`shot.mjs` takes full-page pictures cut at 3600 px and squeezes them
under the size cap. The sample sites are stacked scroll stops, because
a full-page capture of scroll-driven pages shows blank bands.
