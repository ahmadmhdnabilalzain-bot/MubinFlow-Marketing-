#!/bin/bash
# peek.sh <spend.jsonl> <order> [rows] [log] [since HH:MM]: the time, the last
# line of a run's log, the money spent on the order and its latest steps.
date -u +%T
[ -n "$4" ] && grep -vi warn "$4" | tail -n 8 | cut -c1-900
python3 - "$1" "$2" "${3:-8}" "${5:-00:00}" <<'P'
import json
import sys

path, order, rows, since = sys.argv[1:]
with open(path, encoding='utf-8') as f:
    all_rows = [json.loads(line) for line in f]
found = [r for r in all_rows if r.get('order') == order]
paid = [r['costUsd'] for r in found if r['at'][11:] > since
        and isinstance(r['costUsd'], (int, float))]
print(f'usd since {since}:', round(sum(paid), 2))
for r in found[-int(rows):]:
    print(r['at'][11:19], r['step'], r.get('role', ''), r['outcome'])
P
