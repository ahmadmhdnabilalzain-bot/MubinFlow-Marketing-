ROLE: WORKER

# W-PACK-LANE: read every file whole, bring it to the settled answers

Read `docs/briefs/attachments/lean-rules.md` first. Your packs are in the
message that started you. Do the work yourself, start no sub-sessions.
Never read `HANDOVER.md`; `LEDGER.md` only at the numbers cited.

## The rule (5az)

The owner: "seems like we have to audit the pool. clearly there are many
issues". Every question an agent asks must get one answer, and the agent
must be able to use it.

## Do

1. Read `org/settled/README.md`, then `org/settled/RULINGS.md` whole. The
   README's rulings stand above everything there, also where a line says
   OWNER or open. Nothing is left open.
   For the places in your packs, search the topic files for the
   pack's name; you need not read those files whole.
   We sell: website, logo and brand kit, social content (with its
   scheduling), search and AI search, paid ads with replies. Not sold: email
   or WhatsApp campaigns, hosting or domains, shoots, UGC and influencers
   until talent signs up, naming, change orders. A playbook wholly about
   something not sold is kept, marked at its top "Advice only: not a service
   we sell", and nothing sends an agent to offer it.
2. Read EVERY file of your packs from first line to last: not a search. Keep
   a list as you go (`docs/verification/pack-lane-<lane>.txt`: file, whole
   or not, what was mended).
3. Mend in place, the smallest edit that makes the line true:
   - it says other than a settled answer: bring it to the answer, with its
     condition and number;
   - it names a tool or model we do not allow, or offers what we do not
     sell: out;
   - it is out of date (check the official page, date it), or repeats
     itself in other words: one place keeps it, the other points to it;
   - it is vague ("make it engaging") where an agent needs a step, a number
     or an example: write what to do, from a source, or take it out;
   - it says "not read" or "not checked": read it now if the page allows,
     else say plainly it is our judgement.
   Never cut knowledge to save size, never weaken a rule of the owner,
   never invent a source or a figure.
4. A clash with no settled answer: write it to
   `org/settled/more-<lane>.json` in the same form, both sides quoted;
   mend it only when the authority is plain (owner, maker, official page).
5. A generated file (it says so, or `owner-terms.md`) is not edited: name
   its source in your report. Examples and exams that show the old answer
   are mended too. Do not touch `tools`, `packages`, `apps` or
   `org/ledger*`: list what the code must change.

Run validate-pack early: a new line with a figure needs its source tag or
"[judgment]" in the same paragraph, and a file may not pass 300 lines.

## Checks and finish

`node tools/validate-pack.mjs` for each pack, `node tools/check-lines.mjs`,
`node tools/build-pool.mjs`. Do not commit generated pool or text files:
the lead regenerates once. Branch `claude/w-pack-<lane>` from
`claude/adoring-rubin-ijyjx6`, push only there, no pull request; push every
20 minutes; 75 minutes in all. Report to
session_013JoX2gufpA9B8Vif9hnGGA with send_message: files read whole out of
how many, lines mended, the ten that change our work most (before and
after), new clashes, what code must change, what you did not reach.
