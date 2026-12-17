#!/usr/bin/env python3
"""Plants one fault at a time, records the failing check, removes the
fault and records the passing run (LEDGER 4ml, 4kg).

usage: python3 lab/w-price-truth/plant.py   (from the repository root)
Writes proofs/<n>-<name>.txt with: the fault, the failing run, the
clean run."""
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(os.path.dirname(__file__), 'proofs')
os.makedirs(OUT, exist_ok=True)

ENG = 'packages/engine'
MKT = 'packages/marketing'
GUARD = ['node', '--test', 'tools/price-truth.test.mjs']


def vitest(pkg, *files):
    return (['npx', 'vitest', 'run', *files], os.path.join(ROOT, pkg))


FAULTS = [
  ('proposal-price-from-cost',
   'packages/engine/src/marketing/proposal-price.ts',
   'const priceFils = fixed.fils * count;',
   'const priceFils = Math.round(cost.fils * 5) * count; // FAULT',
   vitest(ENG, 'tests/marketing/proposal.test.ts')),
  ('change-order-price-from-cost',
   'packages/engine/src/marketing/proposal-change.ts',
   '  const added = i.priceFils;\n',
   '  const added = i.priceFils || Math.round(\n'
   '    (marketingPiecesCost(i.pieces ?? [], i.rate) as { fils: number })'
   '.fils * 5); // FAULT\n',
   vitest(ENG, 'tests/marketing/proposal.test.ts')),
  ('service-price-from-cost',
   'packages/engine/src/marketing/service-rules.ts',
   '  const price = marketingFilsToMoney(fixed.fils);\n',
   '  const price = marketingFilsToMoney(cost.fils * 5); // FAULT\n',
   vitest(ENG, 'tests/marketing/service-rules.test.ts')),
  ('expectation-guesses-a-price',
   'packages/engine/src/marketing/expectation.ts',
   'const pieceFils = i.ownerPriceFils?.[kind];',
   'const pieceFils = i.ownerPriceFils?.[kind] ?? cost * 5; // FAULT',
   vitest(ENG, 'tests/marketing/expectation.test.ts')),
  ('cost-model-check-removed',
   'packages/marketing/src/marketing/services/toolhost-recommend.ts',
   '    const priced = marketingCostModelPriceCheck(items);\n',
   '    const priced = null as string | null; void items; // FAULT\n',
   vitest(MKT, 'tests/marketing/services/as1-host.test.ts')),
  ('top-up-guesses-a-price',
   'packages/marketing/src/marketing/services/billing.ts',
   '    if (!one.ok) return marketingBillingRefuse(one.code === "no-price"',
   '    if (!one.ok) { fils += 1000; continue; } // FAULT\n'
   '    if (!one.ok) return marketingBillingRefuse(one.code === "no-price"',
   vitest(MKT, 'tests/marketing/services/billing.test.ts')),
  ('client-owner-may-set-a-change-price',
   'packages/marketing/src/marketing/services/billing-order.ts',
   '  const w = await who(e, i.session, i.client, ["operator"]);\n'
   '  if (!w.ok) return w;\n  const held = await load(e, i.client, i.order);'
   '\n  if (!held.ok) return held;\n  const had = ',
   '  const w = await who(e, i.session, i.client,\n'
   '    ["client-owner", "operator"]); // FAULT\n'
   '  if (!w.ok) return w;\n  const held = await load(e, i.client, i.order);'
   '\n  if (!held.ok) return held;\n  const had = ',
   vitest(MKT, 'tests/marketing/services/billing-order.test.ts')),
  ('guard-exported-multiplier',
   'packages/engine/src/marketing/proposal-price.ts',
   '/** What an item with no price is told (4ml). */',
   'export const MARKETING_PROPOSAL_MULTIPLIER = 5; // FAULT\n'
   '/** What an item with no price is told (4ml). */',
   (GUARD, ROOT)),
  ('guard-cost-times-constant',
   'packages/engine/src/marketing/plan-size.ts',
   'const MONEY = /^\\d{1,9}\\.\\d{2}$/;',
   'const priceFils = costFils * 5; // FAULT\n'
   'const MONEY = /^\\d{1,9}\\.\\d{2}$/;',
   (GUARD, ROOT)),
  ('guard-pack-says-cost-times-five',
   'skills/costing-analyst/frameworks/price-rule.md',
   'An item in neither is not priced',
   'The price is the cost sheet x 5, rounded up to AED 10. FAULT\n'
   'An item in neither is not priced',
   (GUARD, ROOT)),
  ('guard-settings-multiplier',
   'packages/contract/src/marketing-product-operator.ts',
   '  attemptsPerStep: z.number().int().min(1).default(2),',
   '  multiplier: z.number().int().min(1).default(5), // FAULT\n'
   '  attemptsPerStep: z.number().int().min(1).default(2),',
   (GUARD, ROOT)),
]


def run(cmd, cwd):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True,
                       timeout=900)
    text = (p.stdout + p.stderr).splitlines()
    keep = [t for t in text if any(k in t for k in (
        'FAIL', 'Tests ', 'Test Files', '# pass', '# fail', 'not ok',
        'AssertionError', 'exports a price', 'computed from cost',
        'price is', 'multiplier'))]
    return p.returncode, '\n'.join(keep[:25])


def main():
    summary = []
    only = sys.argv[1:]
    for n, (name, path, old, new, (cmd, cwd)) in enumerate(FAULTS, 1):
        if only and name not in only:
            continue
        full = os.path.join(ROOT, path)
        original = open(full, encoding='utf-8').read()
        if original.count(old) != 1:
            summary.append(f'{n} {name}: NOT PLANTED (anchor not unique)')
            continue
        try:
            open(full, 'w', encoding='utf-8').write(original.replace(old, new))
            code_bad, out_bad = run(cmd, cwd)
        finally:
            open(full, 'w', encoding='utf-8').write(original)
        code_ok, out_ok = run(cmd, cwd)
        verdict = 'CAUGHT' if code_bad != 0 and code_ok == 0 else 'MISSED'
        with open(os.path.join(OUT, f'{n:02d}-{name}.txt'), 'w') as fh:
            fh.write(f'fault: {name}\nfile: {path}\n'
                     f'planted:\n{new}\n\n--- run with the fault '
                     f'(exit {code_bad}) ---\n{out_bad}\n\n--- fault removed '
                     f'(exit {code_ok}) ---\n{out_ok}\n\nverdict: {verdict}\n')
        summary.append(f'{n:02d} {name}: {verdict}')
        print(summary[-1], flush=True)
    if not only:
        open(os.path.join(OUT, 'summary.txt'), 'w').write(
            '\n'.join(summary) + '\n')


main()
