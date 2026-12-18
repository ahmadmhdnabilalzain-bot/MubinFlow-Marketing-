# Summarise lab/w-gap-logos/verdicts: python3 summary.py [round]
import json, glob, sys
rnd = int(sys.argv[1]) if len(sys.argv) > 1 else None
rows = []
for f in sorted(glob.glob('lab/w-gap-logos/verdicts/*.json')):
    d = json.load(open(f))
    rs = [r for r in d['rounds'] if rnd is None or r['round'] == rnd]
    if not rs: continue
    v = rs[-1]
    pts = ['type', 'colour', 'layout', 'imagery']
    o = [v['ours'][p] for p in pts]; t = [v['rivalScores'][p] for p in pts]
    rows.append((d['row'], d['logo'], v['outcome'], o, t, v['oursOriginality'], v['rivalOriginality'], v['costUsd']))
wins = sum(1 for r in rows if r[2] == 'win')
print(len(rows), 'rows,', wins, 'wins, spend', round(sum(r[7] for r in rows), 2))
for r in rows:
    print(f"{r[2]:4} {r[0]:22} {r[1]:16} ours {r[3]} rival {r[4]} orig {r[5]}/{r[6]}")
