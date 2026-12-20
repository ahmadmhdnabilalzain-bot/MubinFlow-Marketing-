ROLE: WORKER

# FIX-INTEG-2: the open items FIX-INTEG-1 handed back

Read `docs/briefs/attachments/lean-rules.md` first. Each item comes
from FIX-INTEG-1's report on the integration branch.

1. Arabic bypass (4me): tools/arabic-bypass.test.mjs fails on about
   19 files that hold client-read text outside the gate: asset-pipe
   msdf-atlas, layer-stack live/run, marketing combo-chat,
   site-runtime web-b (ar/button, audio/index, loader/shell),
   social-templates trend, text-presets scripts/prove, ui-micro
   (fields, nav, panels, toggles, values, specs, strings), ui-motion
   (index, pieces-a, pieces-b), worker-service combo-order and
   ads-roi/ads-run. Classify each file: text a client reads moves
   into org/client-arabic (en.json and ar.json, the store the gate
   reads) and the code reads it from there; proof and test samples
   go on the tools/lib/arabic-scope.mjs list, one line of reason
   each. No blanket exclusion of a package. Re-run the list after
   merging the base: more files may have landed; cover them too.
2. Platform names: worker-service ads-roi.ts and ads-run.ts write
   platform names in Arabic letters (فيسبوك, تيك توك). The rule the
   web app now follows: platform names stay in Latin letters
   (Facebook, Instagram, TikTok, Google, Snapchat, LinkedIn, X,
   Pinterest). Apply it in client mail too, with a test.
3. Three.js render-shot 404 and the site-blog and site-shop empty
   states (FIX-INTEG-1 items 10 and 11): find the failing case in
   their tests or journeys, fix at the cause, test.
4. Website handover with no domain (lead ruling): when the intake
   says the domain is "not yet", the build runs the page-level
   SEO/GEO gates only and files the page; robots, sitemap, llms,
   canonical and schema that need an absolute origin are written at
   handover, when the client names the domain, through the same
   technical layer; the delivery gate refuses to hand over until the
   origin is known, saying so in words to the client (en and ar
   through the gate store). The og:image points to the hero picture
   of the order, copied into the site folder beside index.html. Tests
   for both paths, and the website-launch journey covers the
   no-domain case.
5. Totals: on the merged branch, run `node --test tools/*.test.mjs`,
   the journeys under tests/journeys, and `pnpm -r typecheck`; fix
   what fails at its cause; a test that fails only under load is
   named with its timings, not loosened.

Out of scope: LEDGER.md, HANDOVER.md, org/rival-gaps, the studio
families index. Do not run the Arabic seat tier (the lead's step).

Checks: everything in item 5, `npm run arabic`, `node
tools/check-lines.mjs`, `node tools/pool.mjs ingest-check`. Live
proof (4kg): the website-launch journey for a no-domain order end to
end, output filed in docs/verification/fix-integ-2.txt. No fal spend.

Branch: claude/fix-integ-2, from origin/claude/magical-wright-yhgtbn.
Push there only; no pull request. Time limit 150 minutes. Report:
per item, what changed and the tests; the item 5 totals.
