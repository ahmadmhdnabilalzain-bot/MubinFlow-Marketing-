ROLE: WORKER

# W-I4: one way to name every product (LEDGER 4sv)

Branch: claude/w-i-concepts (yours); merge
origin/claude/keen-hawking-l3f8cw first. Push only there. No pull
request. Time limit: 3 hours. Report to the lead session
session_01CnH9worjd2ZkRvrkfhLwFb.

## Goal

Every product is named "MubinFlow - <Product>" in all client- and
public-facing text, EN and AR (the name stays in Latin letters):

- MubinFlow - Insurance Brokers
- MubinFlow - Marketing
- MubinFlow - Projects Management
- MubinFlow - Legal
- MubinFlow - F&B
- MubinFlow - Event Management
- MubinFlow - Facilities Management
- MubinFlow - Factories

Exact case, spacing and hyphen (space, hyphen-minus, space).

Owner: "they all share the same logo. the extension after the dash
is difference". Every product uses the one official MubinFlow logo;
no product gets its own mark, icon or colour variant. A lockup is
the official logo followed by " - <Product>". Add to the check: any
per-product logo file or icon used in place of the official logo
(scan shipped site assets and app manifests) is a fault.

Owner (LEDGER 4sx, newest, wins): "marketing app should launch
soon so keep it "live" and its linked to the app you are building
now". MubinFlow - Marketing shows Live; its Start links to our
client app (sign-in and start), not Contact. The summary line "The
Marketing app is not live" changes accordingly; file it in the same
amendment.

Owner (LEDGER 4sw): "all those apps will be tailored systems that
will be sold for related companies. only the marketing app is what
lives on our website. the rest are directed to contact page for demo
booking or any inquiry". Only MubinFlow - Marketing is self-serve
(4sx: shown Live, Start opens our client app).
Every other product's card and page: no sign-up, price or start;
only Contact for a demo or inquiry with that product preselected.
File this in the same amendment as the names; the check also fails
on a sign-up, price or self-serve start for any product but
Marketing in shipped site copy.

## Done when

1. `org/product-names.json`: the list above, one source of truth.
2. `tools/check-product-names.mjs` + test: scans client- and
   public-facing text (apps/web/src/messages, org/client-*,
   org/*-client-lines.json, site copy under jobs/*/docs and lab site
   builds that ship, skills/**/templates or any file the client
   receives; list the globs in the tool) and fails on any other form:
   "MubinFlow for X", "MubinFlow X" without " - ", wrong case of a
   listed product, a product name missing from the list. Planted
   faults for each. Wired into `npm run check`. Internal files
   (LEDGER, briefs, run logs, docs/verification, the repo name
   MubinFlow-Marketing in paths) are out of the scan.
3. Every hit in scanned files is fixed. Code identifiers stay.
4. The mubinflow.ae order: file the owner's words as an amendment
   through the flow tool (tools/visual-flow.mjs amendment path, as
   amendments 1-3 were), text: "all apps are labeled this way:
   MubinFlow - Insurance Brokers, MubinFlow - Marketing, ..." (the
   list above). Then re-run `readback` through the flow so the summary
   reads "Live: MubinFlow - Insurance Brokers" and the Marketing card
   is "MubinFlow - Marketing". Fix the Arabic summary too: the first
   line names MubinFlow; page and button names in Arabic (only product
   names in Latin letters). Do NOT run readback-confirm: the owner
   confirms himself. Cap USD 1 for the readback call.
5. Live run (4kg): run the check over the whole repo and file the
   output at docs/verification/w-i4-names.txt; file the new read-back
   summary (EN and AR) in the same file.

## Out of scope

LEDGER.md, HANDOVER.md, org/ledger-*, readback-confirm, any other
worker's open branch files.

## Checks

- node tools/check-lines.mjs
- node --test tools/check-product-names.test.mjs tools/ledger-map.test.mjs
- apps/web tsc and the message-keys tests

## Report (LEDGER 4st)

Per claim: command, filed output, live run path, every gap.
