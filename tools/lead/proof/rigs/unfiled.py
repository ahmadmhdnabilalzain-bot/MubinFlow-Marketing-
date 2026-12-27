"""What the seller's own log shows, at the moment an order is held, as
bought and never filed; and what the held rows say was lost.
usage: unfiled.py <order dir> <run log>. Prints two numbers for the judge."""
import os
import re
import sys

root, log = sys.argv[1], sys.argv[2]
with open(os.path.join(root, 'places.log')) as f:
    places = f.read().splitlines()
filed = {n for _, _, names in os.walk(os.path.join(root, 'order'))
         for n in names}
named = [m.group(1) for p in places
         for m in [re.search(r' ([^ /]+\.(?:png|mp4|mp3)):', p)] if m]
unfiled = sum(n not in filed for n in named)
said = seen = 0
with open(log) as f:
    rows = [r for r in f.read().splitlines() if r.lstrip().startswith('ROW ')]
for row in rows:
    m = re.search(r'Cast "[^"]*" (\w+): (\d+) paid picture\(s\) lost', row)
    if not m:
        continue
    said += int(m.group(2))
    seen += sum(n.endswith(f'-{m.group(1)}.png') and n not in filed
                for n in named)
print(f'seller shows {unfiled} unfiled; rows say {said} lost, '
      f'seller has {seen}')
