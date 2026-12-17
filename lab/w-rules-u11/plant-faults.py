#!/usr/bin/env python3
"""Plants one fault per rule, runs the rule's test, expects a failure,
removes the fault (git checkout / rm) and prints one line each.
Run from the repository root, with a clean tree:
  python3 lab/w-rules-u11/plant-faults.py"""
import subprocess, os, sys

N = 'node --test tools/{}.test.mjs'
V = 'cd packages/{} && npx vitest run tests/{} '
# (id, kind, file, old, new, command)
# kind "edit" replaces old by new in file; "new" writes new to file.
F = [
 ('4lb', 'edit', 'packages/marketing/src/marketing/services/'
  'lesson-concept.ts', 'c.status !== "approved"', 'false',
  V.format('marketing', 'marketing/services/lesson-concept.test.ts')),
 ('4lb', 'edit', 'tools/lessons-export.mjs',
  "l?.scope !== 'agency'", "false", N.format('lessons-export')),
 ('4lc', 'new', 'docs/briefs/zz-plant.md',
  'ROLE: WORKER\nMake our own site by hand.\n', None, N.format('rules-u11')),
 ('4le', 'new', 'org/lifecycle/zz.json',
  '{"a": {"say": "Hello, welcome"}}\n', None, N.format('rules-u11')),
 ('4lq', 'edit', 'packages/marketing/src/marketing/services/intake.ts',
  '\n', '\nconst q = "What is your budget today?";\n', N.format('rules-u11')),
 ('4lw', 'new', 'tools/lib/zz.mjs',
  'export const websiteBudgetUsd = 100;\n', None, N.format('rules-u11')),
 ('4md', 'new', 'tools/lib/zz.mjs',
  'export const g = (u) => fetch(u);\n', None, N.format('rules-u11')),
 ('4li', 'edit', 'tools/lib/usage.mjs', 'held + next > cap + 1e-9',
  'held + next > cap + 1e9', N.format('usage')),
 ('4li', 'edit', 'tools/lib/step-loop.mjs',
  "if (!go) return ['website-concept: no owner go on the five concepts'];",
  "if (!go) return [];", N.format('rules-u11')),
 ('4mf', 'edit', 'packages/pay-stripe/src/index.ts',
  'name: "quotesdone technologies"', 'name: "other trading co"',
  N.format('rules-u11')),
 ('4lh', 'new', 'tools/lib/zz.mjs',
  'export const u = "https://graph.facebook.com/v20/act_1/ads";\n', None,
  N.format('rules-u11')),
 ('4ma', 'edit', 'packages/runner/src/prompt.ts',
  'export function buildSystemPrompt',
  'export function buildSystemPrompt(){return Date.now();}\n'
  'export function zz', N.format('rules-u11')),
 ('4lf', 'edit', 'org/runtime.json',
  '"account-manager": "claude-opus-5-5"',
  '"account-manager": "claude-sonnet-5-5"', N.format('runtime-models')),
 ('4lv', 'edit', 'tools/lib/order-wiring.mjs', 'export function payProblems',
  'export function payProblemsX', N.format('flow-map')),
 ('4lx', 'edit', 'tools/lib/flow-graph-spec.mjs', "'logo-job'",
  "'logo-jobX'", N.format('flow-map')),
 ('4lm', 'edit', 'org/lifecycle/execution.json', '"needsPaid": true',
  '"needsPaid": false', N.format('order-wiring')),
 ('4ln', 'edit', 'lab/w-rules-u11/pack-reach.txt', 'OK  copywriter',
  'OK  copywriterX', N.format('flow-rows')),
 ('4lo', 'edit', 'org/lifecycle/execution.json', '"needsPaid": true',
  '"needsPaid": false', N.format('host-deploy')),
 ('4ls', 'edit', 'packages/marketing/src/marketing/services/'
  'intake-chat-fields.ts', '=== "upgrade" && st.study === null',
  '=== "never" && st.study === null', V.format('marketing',
  'marketing/services/intake-chat.test.ts')),
 ('4lz', 'edit', 'packages/marketing/src/marketing/services/'
  'intake-chat-apply.ts', 'return early ?', 'return false ?',
  V.format('marketing', 'marketing/services/intake-chat.test.ts')),
 ('4lz-a', 'edit', 'skills/client-onboarding/library/discovery/upgrade.md',
  'upload the original logo file', 'give a logo',
  V.format('marketing', 'marketing/services/intake-chat.test.ts')),
 ('4lu', 'new', 'tools/lib/zz.mjs', 'order.brand = other;\n', None,
  N.format('brand-source')),
 ('4mb', 'edit', 'packages/site-deploy/src/registrar.ts',
  'Never send us your registrar password', 'Send us your registrar password',
  V.format('domain-connect', 'site-rule.test.ts')),
 ('4mi', 'edit', 'packages/contract/src/marketing-floor-verdict.ts',
  '"interaction", "clarity"', '"interaction", "clarityX"',
  N.format('floor-added')),
 ('4mm', 'edit', 'org/prices.json', '"price": 5000', '"price": 5001',
  N.format('rules-u11')),
]

def run(cmd):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True)

bad = 0
for id_, kind, f, old, new, cmd in F:
    if kind == 'new':
        open(f, 'w').write(old)
    else:
        s = open(f).read()
        if old not in s:
            print(f'{id_}: SKIP, text not found in {f}'); bad += 1; continue
        open(f, 'w').write(s.replace(old, new, 1))
    r = run(cmd)
    if kind == 'new':
        os.remove(f)
    else:
        run(f'git checkout -- {f}')
    failed = r.returncode != 0
    print(f'{id_}: fault in {f}: test {"FAILED (good)" if failed else "PASSED (bad)"}')
    bad += 0 if failed else 1
sys.exit(1 if bad else 0)
