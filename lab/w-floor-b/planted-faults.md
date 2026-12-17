# w-floor-b: planted faults (17 Dec 2026)

The work is pack text, so its checks are the existing ones.

## 1. Line over 80 characters (check-lines)

Planted: an 81-character line at the end of law.md.

Result with the fault:

skills/web-developer/library/floor/law.md:165 exceeds 80 characters

Removed. Result after:

line length ok (max 80)

## 2. A source cited in the text but missing from sources.md

Planted: the Aardvark section heading in consumer-2.md cites S47399,
which sources.md does not hold, and no longer cites S47305.

Result with the fault (validate-pack lines naming either id):

FAIL citations: skills/web-developer/library/floor/consumer-2.md:9 cites S47399, which is not in sources.md
FAIL citations: skills/web-developer/sources.md:9217 S47305 is never cited in the pack

Restored. Lines naming S47305 or S47399 after: 0

## 3. Floor files not linked

validate-pack reports each of the seven floor files as not linked from
SKILL.md or its library index. That is the lead's step by the brief.
With links added in a trial copy of SKILL.md, the only remaining
failure was SKILL.md going over 250 lines. The trial copy was
reverted; nothing was left in SKILL.md.
