ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.
Standards: docs/standards/judge-standards.md.

# W-PLAN-TRACE: knowledge applied, plan kept, media checked

The owner asked: are the pool's guides (cinematic, explainer,
script craft) applied by the agents, or do they just sit there? Do
the prompts match the plan, and is the media compared with the plan?

Today (lead's reading of the code, verify it):
- tools/lib/step-sections.mjs retrieves sections per step and records
  { id, sha } on the step; the reviewer reads the same (4vc).
- The writer's film plan (shots: scene, seconds, line, with, endsOn)
  becomes the prompt; social-genfilm-look.mjs refuses hollow words and
  completes camera, lens and light; media-gen builders refuse a
  request missing its fields.
- The senior seat (social-order-seams.mjs `senior`) gets the brief,
  the written piece with its plan, the film's written description
  (motion-gemini describeFilm) and code measures (sync, face, colour,
  loudness), and judges freely.
Gaps: no record of which retrieved rule the maker applied where; no
script-shape check (hook, problem, solution, proof, CTA) on the
plan; no shot-by-shot comparison of description against plan; a
prompt can drift from its shot without anyone noticing.

Build, for social video first (social-content and social-campaigns),
then the same pattern for pictures (carousel and static):
1. Applied rules. The writer returns, per shot and per script beat,
   the ids of the retrieved sections it applied (from its own step
   record only) and one line on how. Code refuses an id it did not
   retrieve. The reviewer is told to check each claim.
2. Script shape. When a piece names a shape (explainer, launch, ad,
   testimonial, short film), code checks the plan has its beats in
   order with timings inside the stated length (read the shapes
   from W-AD-SCRIPTS' files on its branch or the base; if they are
   not merged, define the interface and stub them).
3. Prompt to plan. Each built prompt keeps the shot id; a free check
   confirms every shot's subject, action, camera, light and line
   reached its prompt, and nothing the plan did not ask for was added
   (no extra people, no words on screen).
4. Media to plan. A per-shot sheet for the seat: plan item, what the
   description says, match / partial / missing, with the measure
   where code has one (length, sync, face, colour). A shot marked
   missing returns the piece with that reason. The sheet goes on the
   record.
5. Proof without spend: a dry run through the coded flow
   (tools/genfilm-proof-doors.mjs style fakes, describer faked with a
   description that leaves one beat out) shows the missing beat is
   caught and the piece returned; file it in
   docs/verification/plan-trace.txt.

Decisions (lead): no paid calls; maker and reviewer read the same
knowledge (4vc); never weaken an existing gate; 80-char lines, files
under 300 lines, functions under 30; UAE only; British spelling.
Checks: node tools/check-lines.mjs; your tests; the social-order*,
social-genfilm* and review-film* tests; pool ingest-check.
Time limit: 3 hours. Branch: claude/w-plan-trace. Push there only;
no pull request. Report to the lead via send_message to
session_01MHFn2qZfGw49HcEZ9PSRiG.
