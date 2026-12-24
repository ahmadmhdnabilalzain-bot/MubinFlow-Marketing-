# Playbook: set up and run a moderator team

> Advice only: not a service we sell. Do not offer it.

Verified: 2026-12-14

Brief to hand-in. The input is a community above what one person can
watch. The hand-in is a team sheet: roster, rights, rota, ladder,
handover note, wellbeing rules, safety checks. The Account Manager
signs it; the client releases any public recruiting.

## Steps

1. **Size the work** with the log: items a day, minutes an item,
   hours open. Run `community-health.mjs modload` for the people
   needed; run `exposure` on hard items.
2. **Write the roles table** ([roles](roles-and-tiers.md)) and the
   rights for each moderator; two admins stay staff.
3. **Choose the model**: staff, volunteers with a lead, or paid
   contractor ([volunteers](volunteer-moderators.md)).
4. **Recruit** privately from proven helpers; brief in writing.
5. **Train** on the ladder; five scenarios per step
   ([training](shift-handover-and-training.md)).
6. **Set the rota** with no fixed night for a volunteer; each shift has
   a buddy and a handover note.
7. **Set wellbeing rules**: exposure cap, stop rule, debrief
   ([wellbeing](moderator-wellbeing.md)).
8. **Lock safety**: access list, two-factor, same-day removal
   ([account safety](account-safety.md)).
9. **Review monthly**: actions overturned, reports, answered rate,
   mod hours, anyone stepping back.

## Hand-in: the team sheet

Workload numbers | model | roster with role, rights, start date,
mentor | rota | handover note template | ladder link | wellbeing
rules | access list date | review dates.

## Quality gate

- Workload numbers from the log, not guessed; the `modload` and
  `exposure` outputs pasted.
- No volunteer holds admin, add-admin or invite-from-outside rights.
- Every moderator has a mentor, a trial month and a written brief.
- Matters of law, minors, self-harm and press go up, in writing.
- Each shift has a buddy and a handover note with the same headings.
- Hard content capped; stop rule stated; a person to talk to named.
- Rights removed the day a person leaves; access reviewed in 90 days.
- No pay, hours or targets for a volunteer without the owner's
  decision.

## Worked example (invented)

**Najd Gear**, a Dubai outdoor-gear shop with a Discord of 1,400
members, open 16 hours, about 90 reportable items a day.

1. `modload 90 2 16` gave 3 work hours, 4 slots, 10 people at three
   shifts a week each. That is too many volunteers: the client chose
   to add one paid lead moderator and 5 volunteers at 5 shifts a week
   (`--perWeek 5` gave 6 people).
2. `exposure 60 40 --cap 30` gave 40 minutes, so two people share the
   abuse queue, rotating each week.
3. Roles: the owner and one client admin; the paid lead has delete,
   mute, ban; volunteers have delete, mute, pin; nobody has @everyone.
4. Training: five scenarios per step; two volunteers repeated step 3.
5. Wellbeing: stop rule, buddy, debrief on any threat item.
6. Day 30: two volunteers left; rights removed the same day; rota
   re-run.

## Choosing

- **Volunteers plus paid lead** fits a hobby space with abuse spikes.
  Why not volunteers alone: nobody owns the night.
- **Paid cover** fits a regulated or sales-critical space. Why not
  where members expect peer help: it feels corporate.
- **Rota by modload** fits any size over 100 items a day. Why not a
  small space: one person plus a deputy suffices.

## Advanced method: the load check

Before recruiting run the load sum from the log: items a day, minutes
an item, hours open. Add a margin for peaks and the exposure cap. Hire
or recruit to the figure, not to a feeling. Re-run after two months;
a team sized for a launch week is too big in week nine.

## Traps

- Recruiting in public.
- Two admins who are the same person.
- A rota with fixed nights for volunteers.
- No access removal on the leaver's day.
- A ladder not trained.

## Choosing (additional)

- Under one person's load: no team; a good log. Not volunteers.
- Heavy abuse: paid cover and the wellbeing rules. Not volunteers
  alone.
- A strong proven helper base: volunteers with a lead. Not staff
  only.
