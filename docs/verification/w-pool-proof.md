# Pool use: proof from real records

Made by `node --import tsx tools/pool-proof.mjs --write` from the usage
lines, run files and stored documents under `jobs/`. The file lists are in
`w-pool-proof-files.tsv`.

- served: files in the seat's own packs, and every service's rules and order
  steps.
- whole, part: files that reached a real call, all of it or a cut of it.
- used: six words in a row found in that file alone, not in what the agent
  was told about the job, and seen in what it wrote there. A lower bound: a rule
  followed in other words is not seen.
- named: files a seat named with a rule whose words are in the work. Listed
  only: a claim never makes an agent proved.
- unshown: files a seat named with a rule that is in the file, but whose words
  are not in the work. false: claims of a file not sent or a rule not
  in it.
- said: guides the agent's own answer says it followed. Its word, not proof.

Agents: 31.
- proved: 3
- reached but not seen used: 9
- no real record: 19

Pool files: 6575.
- reached some real call: 759
- never reached: 5819
- no seat can be served: 4

## Per agent

|agent|verdict|served|calls|whole|part|used|said|named|unshown|false|
|---|---|---|---|---|---|---|---|---|---|---|
|managing-director|reached but not seen used|2236|3|0|13|0|0|0|0|0|
|account-manager|reached but not seen used|2303|10|3|14|0|0|0|0|0|
|client-onboarding|proved|2263|8|6|10|1|4|0|0|0|
|marketing-strategist|reached but not seen used|2436|28|1|16|0|0|0|0|0|
|project-manager|no real record|2243|0|0|0|0|0|0|0|0|
|operations-manager|reached but not seen used|2268|6|0|9|0|0|0|0|0|
|creative-director|proved|4321|182|2|307|1|0|0|0|0|
|copywriter|proved|2499|192|26|141|1|5|0|0|0|
|graphic-designer|reached but not seen used|2677|134|16|103|0|17|0|0|0|
|arabic-editor|reached but not seen used|2235|100|6|57|0|7|0|0|0|
|gulf-reader|reached but not seen used|2212|5|3|11|0|0|0|0|0|
|social-media-manager|no real record|2689|0|0|0|0|0|0|0|0|
|performance-lead|no real record|2276|0|0|0|0|0|0|0|0|
|seo-specialist|no real record|2330|0|0|0|0|0|0|0|0|
|ppc-specialist|no real record|2344|0|0|0|0|0|0|0|0|
|cro-specialist|no real record|2374|0|0|0|0|0|0|0|0|
|cro-specialist (crm-email)|no real record|2264|0|0|0|0|0|0|0|0|
|project-manager (costing)|no real record|2460|0|0|0|0|0|0|0|0|
|web-developer|reached but not seen used|2782|96|2|89|0|0|0|0|0|
|marketing-analyst|no real record|2369|0|0|0|0|0|0|0|0|
|generation-specialist|reached but not seen used|2733|439|0|224|0|0|0|0|0|
|film-producer|no real record|2619|0|0|0|0|0|0|0|0|
|film-editor|no real record|2795|0|0|0|0|0|0|0|0|
|Film Editor (colour-grading)|no real record|2589|0|0|0|0|0|0|0|0|
|film-editor (sound-design)|no real record|2574|0|0|0|0|0|0|0|0|
|Film Editor (compositing)|no real record|2698|0|0|0|0|0|0|0|0|
|logo-designer|no real record|2281|0|0|0|0|0|0|0|0|
|logo-designer (business-kit)|no real record|2348|0|0|0|0|0|0|0|0|
|quality-reviewer|no real record|4071|5|0|0|0|0|0|0|0|
|social-media-manager (trends)|no real record|2278|0|0|0|0|0|0|0|0|
|social-media-manager (community)|no real record|2305|0|0|0|0|0|0|0|0|

## Per service

|agent|service|calls|files|
|---|---|---|---|
|managing-director|social-content|3|13|
|account-manager|website|3|16|
|account-manager|none|4|0|
|client-onboarding|website|2|14|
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

- client-onboarding: `skills/client-onboarding/templates/client-brief.md`
  "section 13 lists every not known"
- creative-director: `skills/copywriter/frameworks/arabic-craft.md`
  "brand and product names stay in"
- copywriter: `skills/arabic-editor/library/g4/terms-technology.md`
  "يمكنك سحب موافقتك في أي وقت"

## Files no seat reads: kept as record

- `LEDGER.md`
  the owner's full ledger; seats get the generated rules-in-force digest
- `org/copy-gate.json`
  word lists for the copy gate, which checks the copy in code
- `org/mistakes-of-agents.json`
  the register that maps each mistake to the code fix and its test
- `org/pre-make.json`
  settings of the gate every make tool asks before spending

## Smallest set of real jobs for a record of every agent

An agent is counted for a job when a document of its route names it as maker,
reviewer or signer. The order must buy every service of the route, video and
paid ads included, or those agents are not called.

|job (one order)|new agents|cost on record|
|---|---|---|
|marketing|29|none on record|
|logo|2|none on record|

Cost of the stored jobs, the only prices on record:
- website: USD 277, 730 calls
- content: USD 135, 849 calls

No route's documents name: none.

## What the records on file lack

- Before today a usage line kept no list of the files carried whole or cut.
  Older lines are rebuilt from passages, guides and segments; a segment that
  has changed since cannot be rebuilt, so whole and part are lower bounds.
- No answer text was kept at the door, so most work is judged from stored
  documents and run files only.
- From now the door files both: `pool.carried` on the line and
  beside it (ignored by git). A loop agent's writes are in its run file.
- From now each seat also names the files it worked from and the rule;
  the door checks them and records only file names and results.
- Costs are the sum of the usage lines of the stored jobs; a route never run
  has no figure, and none is guessed.
