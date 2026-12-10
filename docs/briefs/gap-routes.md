ROLE: WORKER

# Brief: a route for every gap, without generating (GC1, GC2)

The owner will not launch until the lead confirms that every kind of
media in the 25 reference accounts can be made (`LEDGER.md` 4cq, 4cx,
4cy). The study's verdicts are in `docs/benchmarks/capability-gaps.md`
and `capability-gaps-2.md`. Your job: for each item marked Gap or
Close, find the route that makes it today, from free reads only.

Allowed: provider documentation and model pages; the Higgsfield
catalogue (free read: list and describe models, `/estimate`); the
ElevenLabs voice library and model docs (free list calls); RunPod and
open-model pages; web search. Not allowed: any call that generates or
costs money, except this one (amended by the lead): up to USD 2 of
Gemini per unit to VIEW public samples (flash model, low resolution,
through the Gemini relay; log each cost). People are AI characters
(4cq). No named real person.

Evidence rule (amended): "Route found" or "Route with a limit" needs a
viewed sample: the provider's own published example or a dated public
sample showing the specific thing at the bar in
`docs/benchmarks/standard.md`. For each sample write the link, date,
what it shows, whether it meets the bar and why. Catalogue listings
and documentation alone give "No route yet", with what would close
it.

For each item write, in `docs/benchmarks/routes/<item>.md`:
- the route: tool, model, settings, inputs we need from the client
  (for example product photographs from 3 angles), steps;
- the evidence it works: the provider's own examples or a dated
  public sample at the needed quality, linked;
- the honest verdict: Route found, Route with a limit (say it), or
  No route yet (say what would close it);
- the cost per piece at today's dated price.

Units (file sets do not overlap):
- **GC1**: gaps 1 to 10 in `capability-gaps.md`.
- **GC2**: gaps 11 to 20 and the items listed apart in
  `capability-gaps-2.md`, including Gulf Arabic voice-over and
  lip-sync (use the attested-usage check in
  `docs/briefs/arabic-proof.md` as the Arabic quality step).

GC1 writes `routes/README-gc1.md` and GC2 writes
`routes/README-gc2.md`, each a table of its items and verdicts.

Checks: `node tools/check-lines.mjs`. British spelling; lines at most
80 characters; no claim of compliance or certification. Branch in your
kickoff message; push only there; no pull request. 60 minutes. Report
to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message.
