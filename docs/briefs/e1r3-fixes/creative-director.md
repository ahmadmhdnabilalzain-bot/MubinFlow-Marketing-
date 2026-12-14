ROLE: WORKER

# E1R3 fix: creative-director

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-creative-director. New scripts go in
`skills/creative-director/scripts/` (create it).

## Fixes

F1. A brief with client questions and routes
(`playbooks/creative-brief.md`; Router: the "Brief" line in SKILL.md and
a "Start here" line for "the client gives a budget", "questions for the
client", "Latin code in an Arabic line"). Add steps with "Done when":
1. Every Latin run in an Arabic line (a code, a model name, a unit) is
   wrapped in a left-to-right isolate (`../uae-market/digits-and-bidi.md`);
   run the Arabic check on the Arabic text alone and clear every flag.
2. A stated budget is read as media plus the agency price, the price
   being the cost sheet x 5 (4ch, `playbooks/pitch-and-defend-an-idea.md`
   "Pricing creative"); say what share is left for media.
3. Client questions: scope and what is being made come first, then
   formats, then audience, then dates; straight questions (4gj).
4. Recommend each format with its reason in the routes.
Worked example (invented): a Ras Al Khaimah tile maker's request with a
product code in the Arabic headline and a budget. Phrase: "Latin run".

F2. Cut-downs cropped from a wider master (`frameworks/production-
quotes.md`, new section; correct `frameworks/platform-native-creative.md`
step 5). Method: 1. For each cut-down, crop width = master height x
target width / target height. 2. Upscale factor = delivery width / crop
width; above 1.0 the cut-down is soft: name it. 3. Name the shots whose
subject falls outside the crop. 4. Fix by shooting or generating at a
size where the crop meets the delivery size, reframing the shot, or
delivering smaller; state which and its cost. 5. State the reserve as a
share of the cost-sheet total, and ask VAT basis as a question to the
client. 6. When a cut is needed, apply the ranked order of `production-
budgets.md`; the hero asset goes last; show any remaining gap. Script:
`scripts/crop-check.mjs <srcW> <srcH> <ratioW> <ratioH> <deliveryW>`.
Worked example: a 16:9 master and a vertical cut-down. Phrase: "crop
width".

F3. A refused cut stays in the totals (`frameworks/production-budgets.md`
"Cutting a budget"). Method: 1. List every line with its status: kept,
cut, refused, sunk. 2. A refused cut stays at full cost; a sunk cost
cannot be cut. 3. Gap = kept + refused + sunk - new budget, on one VAT
basis. 4. The client message describes the plan whose totals include the
refused line. Script `scripts/budget-gap.mjs` (JSON lines to a gap, both
VAT bases at the UAE rate of 5 per cent). Worked example: a campaign
whose client asks to drop a testing line. Phrase: "refused cut".

F4. Shot classes with no data (`frameworks/ai-asset-direction.md`, "Class
a shot from the team's own data"). Add: with no log, a shot with hands,
readable text, crowds or faces defaults to hard; an exact product pack
is a composite or a real plate, not easy. Plan at the cap of two
attempts per component (4k); a stem that names more is stated and
re-planned at two. Script `scripts/rework-plan.mjs` (classes, attempts,
cost per attempt, reserve; prints total and fit). Phrase: "default hard
class".

F5. Schedule inside stated hours (`frameworks/signoff-dates-and-fixed-
slots.md`, new section). Method: 1. List each party's windows (day,
open, close). 2. Place every step, QC and export included, only inside
a window; sum the hours needed against the hours open. 3. If it does not
fit, name the honest date or the overtime, with its cost. 4. The message
to the client must match the table line for line. Script
`scripts/hours-fit.mjs` (windows, task hours; earliest finish or fail).
Phrase: "hours open".

F6. A fixed palette (`frameworks/colour-accessibility.md`, new section
"Fix inside the palette first"; Router line "reversed text", "small
type on a dark block"). Method: 1. Compute every allowed pair with
`scripts/contrast.mjs`. 2. Prefer the one-ink reversal (knock-out) from
the existing palette; a second gold or a new green is not an option when
the palette is fixed. 3. If no pair passes, raise size or weight, or
open a palette change as a separate, signed decision. 4. Ask the printer
about fringing for fine reversed Arabic. Phrase: "inside the palette".

F7. A change after the free revision is spent (`frameworks/handling-
client-notes.md`, the section on how many revisions run, line 148).
Method: 1. Check the revision log first. 2. If used, price
the change: list the cost-sheet lines it touches (writing call, each
automated reader, the OCR check, at most two attempts), x 5, in AED,
paid first (4ea, 4ch). 3. Write Arabic directly; never test a founder's
own translation unedited. Phrase: "change order priced".

F8. Rewrite cap (`frameworks/scope-and-automated-review.md`, section 3
step 4). Replace "Rewrite until all pass" by at most two rewrites (4k);
log every line that passes all readers; at the cap refuse the stuck
line, take forward a line that already passed, write the client one
sentence of reason and the passed line as the way forward (4gi), and the
managing director settles the stuck matter that day. Phrase: "cap of two
rewrites".

## Lines to correct

- frameworks/scope-and-automated-review.md:70-73 raises the no-signer
  risk to "the managing director and the owner" with an owner exception;
  must be the managing director only (4gi). :98 sends a demand for a
  human read "to the owner"; must be the managing director, with the
  reason and a way forward (4gi).
- frameworks/platform-native-creative.md:36 treats a crop as free; must
  point to F2.
- frameworks/handling-client-notes.md:136-137 silence on a preview;
  must say the client's window is 48 hours and silence is approval (4ft).

## Done when

F1 to F8 phrases are in the files named with a worked example and a
Router line each; five scripts tested on two fresh cases (edge: crop
equal to delivery; refused line only; window too short; equal colours);
corrections made and stale phrases gone pack-wide; COMMON checks pass.
