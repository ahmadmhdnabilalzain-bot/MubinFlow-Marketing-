# Playbook: hand-over notes

Verified: 2026-12-06

**Trigger**: any build finishes, a site changes hands, or the client's
own staff will make edits.
**Inputs**: the build file, the `qa-report`, access list.
**Output**: a single page of notes the client's staff can follow without
you, attached to the `landing-page-build`.

## Steps

1. **Write for the reader.** Name the person (Faisal at Sahaab, Mariam at
   Daleel) and what they must do, in plain words, English and Arabic
   if they read Arabic. Done when a reader who did not build the page
   can follow each task.
2. **Include these sections:**
   1. What was built and where it lives (URLs, hosting, platform,
      versions).
   2. Who owns what: domain, DNS, hosting, tag manager, analytics,
      each ad pixel, CRM; with renewal dates.
   3. How to change common things: text, phone number, price, image,
      form recipient; each with steps and a picture or short video.
   4. What not to touch: plugin settings, theme files, tag manager.
   5. How leads flow: form to CRM to notification; what happens when it
      fails; who gets alerted.
   6. How to check it works in two minutes: submit the form, see the
      lead, see the event.
   7. Backups and restore: where, how often, the restore steps.
   8. Updates: who does them and when.
   9. Tracking: events, where to see them, how to test.
   10. Known limits and open items: what was tested, partly tested,
       untested or blocked, and each UNVERIFIED line with its
       residual risk (from the `qa-report`).
   11. Support: how to ask for help and the expected reply time.
   12. Lessons: one line per review round or incident (what failed,
       cause, what changed), read before the next build for this
       client ([lessons register](
       ../library/craft/review-loop.md)).
3. **Test the notes** by following them yourself on staging from
   the top. Done when every step works as written.
4. **Hand over** in a written message; confirm the client has the
   logins in their own password manager (never in the notes
   themselves or in chat).

## Rules

- No secrets, tokens or passwords in notes. Name where they are kept.
- Date the notes and update them after every change.
- One page for staff; technical detail goes in a linked appendix.

## Failure modes

- Notes written for developers: staff cannot use them.
- Notes that omit renewal dates, so the domain or certificate lapses.
- Credentials shared in a chat thread.

## Choosing

- **One-page notes, or a recorded walk-through**: one page for any
  client with staff who edit; add a short screen recording for each
  common change when the staff are not technical. A recording alone
  fails the first time a step changes.
- **English only, or both languages**: both whenever the staff read
  Arabic; otherwise English with an Arabic headline of the three things
  not to touch.
- **Appendix, or in the notes**: technical detail goes to the appendix;
  the page holds only what the staff do.
- **Renewal dates**: always on the page: domain, certificate, plugin
  licences, the hosting plan.
- **Does not fit**: a site the agency keeps maintaining under a signed
  mandate with no client staff edits; there a short owner-and-access
  list is enough.
- **Trap**: notes tested only by their author. Hand them to someone who
  did not build the page and watch where they stop.
