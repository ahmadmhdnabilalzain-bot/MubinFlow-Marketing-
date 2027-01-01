"""The timeline of one hard website run (who, when, what), from its log.

python3 tools/lead/proof/website-hard-report.py <log.jsonl> <head>
"""
import collections
import json
import re
import sys
import textwrap

rows = [json.loads(x) for x in open(sys.argv[1])]
talks = {r['talk']: r for r in rows if 'talk' in r}


def line(text, lead='  '):
    for part in textwrap.wrap(text, 78 - len(lead), break_long_words=True):
        print(lead + part)


def reasons(r):
    found = re.search(r'"reasons":\["(.*?)"', r['why'])
    return found.group(1) if found else ''


def note(r):
    """A hold as the order's record has it: filed, then lifted by what."""
    what = f"{r.get('step', 'order')} ({r['note'].split('|')[0]})"
    if r.get('released') or r.get('goOns'):
        return f'hold on {what} lifted by an answer (a person)'
    if r.get('woken'):
        return f"hold on {what} lifted by the clock, try {r['tries']}"
    return f'hold filed on {what}; the clock asks again' if r.get(
        'clock') else f'hold filed on {what}; waits for an answer'


def said(r):
    if 'what' in r:
        return None if r['what'] == 'answered' else f"{r['who']}: {r['what']}"
    if 'ruling' in r:
        stands = {True: 'stands', False: 'does not stand'}.get(r.get('stands'))
        return f"manager: {r['ruling']} {stands or ''}"
    if 'talk' in r:
        return (f"talk {r.get('channel')} {r.get('asker')} to {r.get('to')}: "
                f"{r.get('state')}, turn {r.get('turns')}")
    if 'note' in r:
        return note(r)
    if 'notice' in r:
        return f"client told ({r['notice'].split('/')[-1]}): {r['en']}"
    if 'row' in r:
        return f"team row {r['row']}: {r['status']}"
    if r.get('job') and r.get('state') in ('retrying', 'held', 'gave-up'):
        why = r['why'].split('. Compare /')[0][:170]
        return f"step {r['job']} {r['state']}: {why}".rstrip(': ')
    return None


def head():
    print('Hard website order, paid, stand-in seats. '
          f'Head {sys.argv[2]}.')
    print()
    line('Stood in: every model seat and the picture model, the payment event '
         'and the client\'s replies. The council, the five concepts, their '
         'previews, the business read and the site documents\' sign-offs are '
         'filed as recorded answers. Not covered here: real flow runs of the '
         'council, the concepts and the sign-offs; other proofs walk them.',
         '')
    line('Planted once each: a lost call for the seats in the timeline, a '
         'refusal where the seat makes or judges, and one ruling against the '
         'build that the manager then takes back. No process is killed here; '
         'the kill walks are separate tests.', '')
    line('Times are the walk\'s own clock; a step is 10 minutes. At the end '
         'the clock goes on to late morning and mail is sent once more. No '
         'model was called and nothing was paid.', '')


def timeline():
    print()
    print('Timeline')
    seen = set()
    for r in rows:
        text = said(r)
        at = r.get('at', '')
        if text and (at, text) not in seen:
            seen.add((at, text))
            line(f'{at[6:11]} {text}')


def holds():
    notes = [r for r in rows if 'note' in r]
    keys = {(r.get('step'), r['note'], r.get('tries')) for r in notes
            if r.get('woken')}
    by_hand = [r for r in notes if r.get('released') or r.get('goOns')]
    line('1. Who lifted the holds: the flow\'s own clock, from the order\'s '
         f'record. Lifted by the clock: {len(keys)}. Lifted by a person: '
         f'{len(by_hand)}. The walk only ticks; it answers no alarm.')
    empty = sorted({r['job'] for r in rows if r.get('state') == 'held'
                    and r.get('job') and not r.get('why')})
    line(f'2. Held lines with no reason ({", ".join(empty)}): the report of '
         'the tick, not the record. A step resting on an earlier hold is '
         'reported without repeating it; ready-to-judge is a wait for the '
         'judge, which the walk plays, and is no held matter.')


def answers():
    print()
    print('Answers')
    holds()
    status = {r['row']: r['status'] for r in rows if 'row' in r}
    mail = [(r['mail'], r['queued'], r['sent']) for r in rows if 'mail' in r]
    line(f'3a. client-not-told: mail (when, queued, sent): {mail}. Nothing '
         'goes in quiet hours and the walk\'s clock runs through the night. '
         f"Row at the end: {status.get('client-not-told', 'none')}.")
    sector = {r['profile'] for r in rows if 'profile' in r}
    line(f'3b. reading-missed: the walk\'s client has the profile sector '
         f'{sorted(sector)}, a sample value the study cannot read as a '
         "field. Row at the end: "
         f"{status.get('reading-missed', 'none')}.")
    built = [r['version'] for r in rows if r.get('record') == 'website-build']
    seen = [(r['compared'], r['verdict']) for r in rows if 'compared' in r]
    line(f'4a. website-build versions {built}; compared {seen}. Versions 2 '
         'and 3 are repairs owed by the "differs" verdicts planted. Version 3 '
         'has no comparison of its own: it went out on that of the same '
         'bytes.')
    signs = [r['role'] for r in rows if r.get('record') == 'website-copy'
             and r.get('kind') == 'sign-off']
    line(f'4b. website-copy sign-off records are by {signs}: the director\'s '
         'sign-off and the client\'s own approval.')


def counts():
    print()
    print('Talks at the end')
    for name, t in talks.items():
        by = str(t.get('last')).split(' ')[0]
        line(f"{t.get('channel')} {name[:40]}: {t.get('state')}, closed by "
             f"{by}, opener {t.get('asker')}")
    print()
    print('Counts')
    count = collections.Counter(t.get('state') for t in talks.values())
    line(f'talks: {dict(count)}')
    line('closed by another than the opener: ' + str(sum(
        str(t.get('last')).split(' ')[0] != t.get('asker')
        for t in talks.values())))
    marks = collections.Counter((r['who'], r['mark']) for r in rows
                                if r.get('what') == 'answered'
                                and r.get('mark'))
    line('one seat asked the same words again after it answered: '
         + str([w for (w, _), n in marks.items() if n > 1]))
    line('faults planted: ' + str(sum(str(r.get('what', '')).startswith(
        ('silent', 'said no')) for r in rows)))
    held = [r for r in rows if 'heldMatter' in r]
    line(f"held matters seen: {len({r['heldMatter'] for r in held})}; most "
         'rows one matter had at once: '
         f"{max([r['rows'] for r in held], default=0)}")
    late = [r['en'] for r in rows if 'notice' in r and any(
        w in r['en'].lower() for w in ('delay', 'longer', 'late', 'sorry'))]
    line(f"client messages: {sum('notice' in r for r in rows)}; of delay: "
         f'{late}')
    for r in rows:
        if r.get('end') == 'delivery':
            line(f"{r['file']} at the end: held rows {r['open']}")
    for r in {r['row']: r for r in rows if 'row' in r}.values():
        line(f"team row {r['row']} ({r['status']}): {reasons(r)}")


head()
timeline()
answers()
counts()
