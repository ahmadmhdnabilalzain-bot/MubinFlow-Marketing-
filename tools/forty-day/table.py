# the table of one run: what the client was told, then each post's end
import sys

lines = open(sys.argv[1]).read().splitlines()
rows = []
for line in lines:
    if line.startswith('MSG '):
        _, at, kind, key, rest = line.split(' ', 4)
        if 'script' not in key:
            key = key.split('mubinflow-social-1')[-1]
            rows.append((at, key, rest[rest.find('|') + 1:].strip()))
for at, key, text in sorted(rows):
    print(at[5:16], key, text[:200])
for line in [x for x in lines if x.startswith('DAY ')][-3:]:
    print(line[:100])
print(next((x[:200] for x in lines if x.startswith('LONG ')), 'NO LONG LINE'))
