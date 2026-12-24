# Pool use: proof from real records

Made by `node --import tsx tools/pool-proof.mjs --write` from the usage
lines, run files and stored documents under `jobs/`. The file lists are in
`w-pool-proof-files.tsv`.

- served: files in the seat's own packs, and every service's rules and order
  steps.
- whole, part: files that reached a real call, all of it or a cut of it.
- used: six words in a row found in that file alone, not in what the agent
  was told about the job, and seen in what it wrote. A lower bound: a rule
  followed in other words is not seen.
- said: guides the agent's own answer says it followed. Its word, not proof.

Agents: 31.
- proved: 2
- reached but not seen used: 10
- no real record: 19

Pool files: 6568.
- reached some real call: 753
- never reached: 5817
- no seat can be served: 1645

## Per agent

|agent|verdict|served|calls|whole|part|used|said|
|---|---|---|---|---|---|---|---|
|managing-director|reached but not seen used|677|3|0|13|0|0|
|account-manager|reached but not seen used|746|10|3|14|0|0|
|client-onboarding|reached but not seen used|476|7|1|9|0|0|
|marketing-strategist|reached but not seen used|877|28|1|16|0|0|
|project-manager|no real record|454|0|0|0|0|0|
|operations-manager|reached but not seen used|711|6|0|9|0|0|
|creative-director|proved|2679|182|2|307|2|0|
|copywriter|proved|941|192|26|141|1|5|
|graphic-designer|reached but not seen used|1086|134|16|103|0|17|
|arabic-editor|reached but not seen used|678|100|6|57|0|7|
|gulf-reader|reached but not seen used|655|5|3|11|0|0|
|social-media-manager|no real record|1098|0|0|0|0|0|
|performance-lead|no real record|715|0|0|0|0|0|
|seo-specialist|no real record|773|0|0|0|0|0|
|ppc-specialist|no real record|783|0|0|0|0|0|
|cro-specialist|no real record|813|0|0|0|0|0|
|crm-email-specialist|no real record|707|0|0|0|0|0|
|costing-analyst|no real record|670|0|0|0|0|0|
|web-developer|reached but not seen used|1174|96|2|89|0|0|
|marketing-analyst|no real record|812|0|0|0|0|0|
|generation-specialist|reached but not seen used|1109|439|0|224|0|0|
|film-producer|no real record|995|0|0|0|0|0|
|film-editor|no real record|1171|0|0|0|0|0|
|colourist|no real record|998|0|0|0|0|0|
|sound-designer|no real record|1016|0|0|0|0|0|
|compositor|no real record|1074|0|0|0|0|0|
|logo-designer|no real record|724|0|0|0|0|0|
|business-kit-designer|no real record|790|0|0|0|0|0|
|quality-reviewer|no real record|2480|5|0|0|0|0|
|trend-analyst|no real record|491|0|0|0|0|0|
|community-manager|no real record|518|0|0|0|0|0|

## Per service

|agent|service|calls|files|
|---|---|---|---|
|managing-director|social-content|3|13|
|account-manager|website|3|16|
|account-manager|none|4|0|
|client-onboarding|website|1|9|
|client-onboarding|none|4|0|
|marketing-strategist|website|26|16|
|operations-manager|website|4|9|
|creative-director|website|84|137|
|creative-director|social-content|94|181|
|copywriter|website|109|113|
|copywriter|social-content|83|70|
|graphic-designer|website|14|58|
|graphic-designer|social-content|120|63|
|arabic-editor|website|99|63|
|gulf-reader|website|4|11|
|web-developer|website|94|89|
|generation-specialist|website|45|29|
|generation-specialist|social-content|394|198|
|quality-reviewer|none|5|0|

## Evidence for each file counted as used

- creative-director: `skills/copywriter/frameworks/arabic-craft.md`
  "brand and product names stay in"
- creative-director: `skills/graphic-designer/examples/rimal-carousel.md`
  "and ibm plex sans arabic source"
- copywriter: `skills/arabic-editor/library/g4/terms-technology.md`
  "يمكنك سحب موافقتك في أي وقت"

## Files no seat can be served

|folder|files|
|---|---|
|docs/benchmarks|1414|
|skills|93|
|docs/research|77|
|docs/standards|41|
|docs/references|13|
|LEDGER.md|1|
|org/cd-rubric.json|1|
|org/copy-gate.json|1|
|org/gen-models.json|1|
|org/mistakes-of-agents.json|1|
|org/pre-make.json|1|
|org/service-scope.json|1|

## Smallest set of real jobs for a record of every agent

An agent is counted for a job when a document of its route names it as maker,
reviewer or signer. The order must buy every service of the route, video and
paid ads included, or those agents are not called.

|job (one order)|new agents|cost on record|
|---|---|---|
|marketing|29|none on record|
|logo|2|none on record|

Cost of the stored jobs, the only prices on record:
- website: USD 275, 729 calls
- content: USD 135, 849 calls

No route's documents name: none.

## What the records on file lack

- Before today a usage line kept no list of the files carried whole or cut.
  Older lines are rebuilt from passages, guides and segments; a segment that
  has changed since cannot be rebuilt, so whole and part are lower bounds.
- No answer text was kept at the door, so most work is judged from stored
  documents and run files only.
- From now the door files both: `pool.carried` on the line and
  `answers/<callId>.txt` beside it. A loop agent's writes are in its run file.
- Costs are the sum of the usage lines of the stored jobs; a route never run
  has no figure, and none is guessed.
