# Playbook: gulf audience research

## Trigger

The dossier has an audience question that desk data cannot answer, or
a segment has no evidence beyond assumption. Method reference:
[gulf audience research](../frameworks/gulf-audience-research.md).

## Inputs

`client-brief`, `measurement-plan`, and the client's own data (CRM,
reviews, chat themes) as listed in the brief.

## Steps

1. Write the decision the research will change and its value in AED.
   Done when one line names the decision, owner and date.
2. Exhaust owned data first: reviews, search terms, chat themes.
   Done when the gap list shows what remains unknown.
3. Choose the cheapest method that closes the gap (ladder in the
   framework). Done when method, sample and cost are stated, with a
   no-go line: stop if the price exceeds a tenth of the decision's
   value.
4. Draft the instrument in English and Arabic (and a third language if
   needed). Done when a back-translation and a five-person pilot are
   noted.
5. Prepare the consent line and the data-handling line. Done when the
   compliance owner has seen them; fieldwork waits for the client's
   release (LEDGER 4a; it contacts real people).
6. Prepare the field plan for the client to run: recruiter or panel
   brief, quotas, dates. The agent never fields it. The agency
   prepares the plan; no step waits for a person in the agency;
   Arabic wording is checked by the automated read.
6b. **Size the sample.** Margin of error is about 0.98 over the square
   root of n at 50 per cent for a simple random sample; a subgroup
   uses its own n. Tracker per-wave size comes from the smallest change
   to see ([A short bilingual survey](
   ../frameworks/gulf-audience-research.md)). Quote it as indicative.
   [judgment]
   A finding that will rest on a claim is a claim test: write who
   was asked, how many, how chosen, the margin for that n and the n
   for the margin wanted, and the selection bias; then the sums in
   [sums before the test](
   ../../measurement/test-sums-and-claims.md). Done
   when the claim carries its n and margin.
7. Clean and weight returned data per the framework. Done when raw
   and weighted figures sit side by side with n for each cell.
8. Write findings into the dossier, each graded. Done when every
   finding states what it changes.

## Decision points

- Cell under 60: direction only.
- Raw and weighted differ by over 5 points: report both.
- Respondents under 18 or a sensitive topic: stop and ask the Account Manager.
- Panel sample all English-speaking when the audience is mixed:
  extend fieldwork in Arabic or downgrade the finding.

## Quality gate

Pre-handoff checklist plus: instrument in each language, consent line,
n and dates on every number, weights stated.

## Output

Findings inside `research-dossier`
([template](../templates/research-dossier.md)). Method line example:
[Daleel dossier](../examples/dossier-daleel-home-care.md).

## Failure modes

- Questions of intent read as demand: re-ask as past behaviour.
- A Dubai panel standing for all emirates: report as Dubai only.
- Translation that reads as another region's dialect to UAE readers:
  run the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`).
- Fieldwork overlapping Ramadan evenings or Eid: expect lower recruitment.

## Effort

Desk plus owned data: half a day. Survey: three to four weeks with
field time. Interviews: two weeks.
