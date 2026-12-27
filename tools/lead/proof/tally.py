"""Counts the sends of one order, and names any place sent twice."""
import collections
import sys

with open(sys.argv[1]) as f:
    lines = f.read().splitlines()
places = collections.Counter(lines)
kinds = collections.Counter(line.split(' ')[-1] for line in lines)
over = sum(n > 1 for n in places.values())
print('sends', len(lines), 'places', len(places), 'over1', over,
      dict(kinds))
for place, n in places.items():
    if n > 1:
        print('  ', n, place[-160:])
