#!/usr/bin/env bash
# Live run of the real tools on a realistic internal case (no paid
# call is made). Run from the repository root. Output: live-run.txt
set -u
T=$(mktemp -d)
echo "== 4lm 4lo 4lu: our own site, then a client, through the flow tool"
cat > "$T/mk.mjs" <<'JS'
import fs from 'node:fs';
const { signedIntake, EXISTING_BRAND } = await import(
  process.cwd() + '/tools/lib/intake-testkit.mjs');
fs.writeFileSync(process.argv[2], JSON.stringify(signedIntake(
  { brandSource: EXISTING_BRAND })));
JS
node "$T/mk.mjs" "$T/intake.json"
echo "# a client job, no intake: refused"
node tools/visual-flow.mjs init "$T/a.json" --job client
echo "# our own site, no stand-in brief: refused"
node tools/visual-flow.mjs init "$T/b.json" --job agency-only
echo "# a client job with the signed intake: opens (brand existing)"
node tools/visual-flow.mjs init "$T/c.json" --intake "$T/intake.json" \
  --signed client-brief,council-record,website-copy,website-visuals,website-design,measurement-plan,website-brief,website-motion-choice
node -e 'const o=JSON.parse(require("fs").readFileSync(process.argv[1]));
console.log("brand kept:",o.brand.kind,o.brand.logo.file)' "$T/c.json"
echo '{"role":"web-developer","kind":"make"}' > "$T/rec.json"
echo "# the build before payment: refused"
node tools/visual-flow.mjs build "$T/c.json" "$T/rec.json"
echo "# after payment: recorded"
node tools/visual-flow.mjs paid "$T/c.json"
node tools/visual-flow.mjs build "$T/c.json" "$T/rec.json"
echo; echo "== 4lv 4lx 4ln: the chart against the code"
node tools/flow-map.mjs --check && echo "flow map: no problem"
echo; echo "== 4lb: a rejected-concept lesson through the export"
cat > "$T/lessons.json" <<'JSON'
[{"id":"k1","client":"c-1","scope":"agency","roles":["creative-director"],
"artifacts":["website-concept"],"trigger":"return","ground":"brief",
"rule":"Do show the suite, not one product.","evidence":"private",
"status":"approved","hits":0,"repeats":2,"held":0,"reach":2},
{"id":"k2","client":"c-2","scope":"client","roles":["creative-director"],
"artifacts":["website-concept"],"trigger":"return","ground":"taste",
"rule":"One client only.","evidence":"private","status":"approved",
"hits":9,"repeats":9,"held":0,"reach":1}]
JSON
node tools/lessons-export.mjs "$T/lessons.json" --out "$T/out.json"
cat "$T/out.json"
echo; echo "== 4mb: the guide for a provider, with the exact records"
node tools/domain-connect.mjs guide godaddy example.ae --ip 192.0.2.1 \
  --cname h.example.test | head -12
echo; echo "== rules of U11"
node --test tools/rules-u11.test.mjs 2>&1 | grep -E "^(ok|not ok|# (pass|fail))"
rm -rf "$T"
