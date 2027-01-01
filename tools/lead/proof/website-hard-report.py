"""The timeline of one hard website run (who, when, what), from its log.

python3 tools/lead/proof/website-hard-report.py <log.jsonl> <head>
"""
import collections
import json
import sys
import textwrap

rows = [json.loads(x) for x in open(sys.argv[1])]
talks = {}
for r in rows:
    if 'talk' in r:
        talks[r['talk']] = r


def line(text, lead='  '):
    for part in textwrap.wrap(text, 78 - len(lead), break_long_words=True):
        print(lead + part)


def said(r):
    if 'what' in r:
        if r['what'] == 'answered':
            return None
        return f"{r['who']}: {r['what']}"
    if 'ruling' in r:
        stands = {True: 'stands', False: 'does not stand'}.get(r.get('stands'))
        return f"manager: {r['ruling']} {stands or ''}"
    if 'talk' in r:
        return (f"talk {r.get('channel')} {r.get('asker')} to {r.get('to')}: "
                f"{r.get('state')}, turn {r.get('turns')}")
    if 'notice' in r:
        return f"client told ({r['notice'].split('/')[-1]}): {r['en']}"
    if 'row' in r:
        return f"team row {r['row']}: {r['status']}"
    if r.get('job') and r.get('state') in ('retrying', 'held', 'gave-up'):
        why = r['why'].split('. Compare /')[0]
        return f"step {r['job']} {r['state']}: {why[:170]}"
    return None


print(f'Hard website order, paid, stand-in seats. Head {sys.argv[2]}.')
print()
line('Stood in: every model seat and the picture model, the payment event '
     'and the client\'s replies. The council, the five concepts, the business '
     'read and the site documents\' sign-offs are filed as recorded answers.',
     '')
line('Planted once each: a lost call for the seats listed in the timeline, a '
     'refusal where the seat makes or judges, and one ruling against the '
     'build that the manager then takes back.', '')
line('This run kills no process; the kill walks are separate tests. The team '
     'rows client-not-told (the walk has no mail sender) and reading-missed '
     'also come in a run with nothing planted.', '')
line('Times are the walk\'s own clock; one step is 10 minutes. No model was '
     'called and nothing was paid.', '')
print()
print('Timeline')
seen = set()
for r in rows:
    text = said(r)
    if text and (r.get('at'), text) not in seen:
        seen.add((r.get('at'), text))
        line(f"{r['at'][6:11] if r.get('at') else ''} {text}")
print()
print('Talks at the end')
for name, t in talks.items():
    by = str(t.get('last')).split(' ')[0]
    line(f"{t.get('channel')} {name[:40]}: {t.get('state')}, closed by {by}, "
         f"opener {t.get('asker')}")
print()
print('Counts')
count = collections.Counter(t.get('state') for t in talks.values())
line(f'talks: {dict(count)}')
line('closed by another than the opener: ' + str(sum(
    str(t.get('last')).split(' ')[0] != t.get('asker')
    for t in talks.values())))
marks = collections.Counter((r['who'], r['mark']) for r in rows
                            if r.get('what') == 'answered' and r.get('mark'))
line('one seat asked the same words again after it answered: '
     + str([w for (w, _), n in marks.items() if n > 1]))
line('faults planted: ' + str(sum(
    str(r.get('what', '')).startswith(('silent', 'said no')) for r in rows)))
signs = [r['copyRecord']['role'] for r in rows
         if r.get('copyRecord', {}).get('kind') == 'sign-off']
line(f'website-copy sign-off records, by whom: {signs}')
late = [r['en'] for r in rows if 'notice' in r and any(
    w in r['en'].lower() for w in ('delay', 'longer', 'late', 'sorry'))]
line(f"client messages: {sum('notice' in r for r in rows)}; of delay: {late}")
held = [r for r in rows if 'heldMatter' in r]
line(f"held matters seen: {len({r['heldMatter'] for r in held})}; most rows "
     f"one matter had at once: {max([r['rows'] for r in held], default=0)}")
for r in rows:
    if r.get('end') == 'delivery':
        line(f"{r['file']} at the end: held rows {r['open']}")
        if r['made']:
            line(f"made: {r['made']}")
for r in rows:
    if 'row' in r:
        why = json.loads(r['why'] + ('' if r['why'].endswith('}') else '"]}'))
        line(f"team row {r['row']}: {'; '.join(why.get('reasons', []))}")
