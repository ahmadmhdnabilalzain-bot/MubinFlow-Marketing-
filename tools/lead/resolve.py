#!/usr/bin/env python3
"""Resolves the merge conflicts whose answer is always the same.

Run inside the worktree of an unfinished merge:
  python3 resolve.py            spend logs, ledger scope and map, LEDGER.md
  python3 resolve.py --ingests  org/pool-ingests.json
"""
import json
import re
import subprocess
import sys

INGESTS = 'org/pool-ingests.json'


def git(*args):
    return subprocess.run(['git', *args], capture_output=True,
                          text=True).stdout


def side(n, path):
    """The file of one side of the conflict: 2 is ours, 3 is theirs."""
    return git('show', f':{n}:{path}')


def as_json(value):
    return json.dumps(value, indent=1, ensure_ascii=False) + '\n'


def union_lines(ours, theirs):
    seen = dict.fromkeys(ours.splitlines() + theirs.splitlines())
    return '\n'.join(seen) + '\n'


def merge_scope(ours, theirs):
    a = json.loads(ours)
    for key, value in json.loads(theirs).items():
        if isinstance(value, dict):
            for ident, entry in value.items():
                a.setdefault(key, {}).setdefault(ident, entry)
    return as_json(a)


def merge_map(ours, theirs):
    a = json.loads(ours)
    ids = {x['id'] for x in a}
    a += [x for x in json.loads(theirs) if x['id'] not in ids]
    a.sort(key=lambda x: (len(x['id']), x['id']))
    return as_json(a)


def merge_ledger(text):
    """Keeps every rule entry of both sides of each conflict, in order."""
    def pick(m):
        parts = re.split(r'(?=^- \*\*4)', m[1] + m[2], flags=re.M)
        entries = sorted({e.strip('\n') for e in parts if e.strip()})
        return '\n'.join(entries) + '\n'
    return re.sub(r'<<<<<<< .*?\n(.*?)=======\n(.*?)>>>>>>> .*?\n', pick,
                  text, flags=re.S)


def resolved(path):
    if path.startswith('spend/'):
        return union_lines(side(2, path), side(3, path))
    if path == 'org/ledger-scope.json':
        return merge_scope(side(2, path), side(3, path))
    if path.startswith('org/ledger-map/'):
        return merge_map(side(2, path), side(3, path))
    if path == 'LEDGER.md':
        with open(path, encoding='utf-8') as f:
            return merge_ledger(f.read())
    return None


def put(path, text):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    git('add', path)


def merge_ingests():
    """Appends their ingests we do not have; the caller normalises."""
    a, b = (json.loads(side(n, INGESTS)) for n in (2, 3))
    key = 'ingests'
    seen = {json.dumps(x, sort_keys=True) for x in a[key]}
    a[key] += [x for x in b[key]
               if json.dumps(x, sort_keys=True) not in seen]
    with open(INGESTS, 'w', encoding='utf-8') as f:
        json.dump(a, f, ensure_ascii=False)


def main(argv):
    if '--ingests' in argv:
        merge_ingests()
        return
    for path in git('diff', '--name-only', '--diff-filter=U').split():
        text = resolved(path)
        if text is None:
            print('left', path)
        else:
            put(path, text)


if __name__ == '__main__':
    main(sys.argv[1:])
