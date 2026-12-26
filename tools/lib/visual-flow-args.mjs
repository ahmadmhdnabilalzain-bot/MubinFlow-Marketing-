// The command line of tools/visual-flow.mjs: how to call each command,
// and how its flags are read.
//
//   node tools/visual-flow.mjs init <order.json> [--client n]
//     [--signed a,b] [--job agency-only|client] [--order-version n]
//     [--scenario new|upgrade] [--order-id id]
//     [--stand-in file --stand-in-by role]
//     [--languages en,ar]  (the client's answer, for an order with no
//     signed intake; without an answer no step is made, LEDGER 5bf)
//     [--read file --read-by role --read-signed-by role]
//     (the business read of the order, LEDGER 4jz; without it no step)
//     --intake <signed-intake.json> (a client job: the intake chat's
//     output, LEDGER 4lm) or, for our own site (--job agency-only)
//     only, --stand-in-brief <file> (the recorded stand-in for the
//     chat); neither: refused
//     (a signed-intake order always: no step before the read-back seat
//     has restated the brief and the client confirmed)
//     [--brand existing|none --brand-file source.json --guidelines yes
//     --logo-order id]   (LEDGER 4lu: the signed intake's brandSource;
//     with none, a linked logo order is recorded and the job waits)
//   node tools/visual-flow.mjs reintake <order.json> --intake <signed>
//     (LEDGER 4pr: the client changed the list after confirming; only
//     before any step is recorded; the old intake is kept superseded)
//   node tools/visual-flow.mjs screens <order.json> --dir <folder>
//     (files the folder's product screens as intake uploads; no call)
//   node tools/visual-flow.mjs ask <order.json> --question <q.json>
//     (an agent's question for the client: {question, why, options?,
//     blocking, needs, by}; one bilingual message is queued; a blocking
//     one holds only the steps in "needs")
//   node tools/visual-flow.mjs answer <order.json> --id q1 --by <name>
//     (--option <key> | --said "<words>")   remind <order.json>
//     read-questions <order.json> (the read's open fields as questions)
//     brief-arabic <order.json> (the Arabic seat drafts the brief)
//     readback <order.json> (a second seat restates the signed brief;
//     a fact mismatch holds the order)   readback-confirm <order.json>
//     --typed <word> --by <name>   questions <order.json>
//   node tools/visual-flow.mjs council <order.json> [--run-dir d]
//     [--rehearse | --preflight]
//     [--members <module, for a trial>] [--job-number C-NNNN-JNNN]
//     [--screens file] [--old-copy file,...] [--out run.json]
//     (--screens: ids, or {screens, screenOf: id -> product}; a family
//     brief needs screens of every live product; --old-copy: the
//     current site's copy files, on a rework, LEDGER 4ih)
//     (LEDGER 4lm 3-4: runs the council; only an accepted run is
//     recorded as the council-record, and no concept starts without it)
//   node tools/visual-flow.mjs logo <order.json> <logo.json>
//     (the logo job delivered and approved by the client)
//   node tools/visual-flow.mjs make <order.json> <artifact>
//     --job-number <n>  (the agents make business-read, client-brief or
//     assessment-website; run under tsx, LEDGER 4lc) and
//     signoff <order.json> <artifact> --typed <word> [--by name]
//     [--client <id of the signed-in seat>; without it only our own
//     site's order is signed]
//     [--said "<the sentence the word was in>"]
//   node --import tsx tools/visual-flow.mjs new-concepts <order.json>
//     --said "<words>" --by owner  (sets the signed concept round aside)
//   node tools/visual-flow.mjs make <order.json> website-concept
//     --job-number <n> [--council-run run.json] [--model m]  (the
//     creative director's team writes the document around the council's
//     five; blind bench and the director's review; filed for the
//     creative director's sign-off, LEDGER 4ld, 4lk, 4qp)
//   node tools/visual-flow.mjs owner-answer <order.json> <answers.json>
//     --by <owner>  (judgeBy owner: the owner's pick, reject or change)
//   node tools/visual-flow.mjs stand-in <order.json> --brief <file> --by <who>
//     (LEDGER 4lm: own site only; the written brief stands in for the
//     chat and payment; refused on a paid or read-back order)
//   node tools/visual-flow.mjs next <order.json>
//   node tools/visual-flow.mjs step <order.json> <record.json>
//     [--doc <document.json>]
//   node tools/visual-flow.mjs pick <order.json> <pick.json>
//   node tools/visual-flow.mjs motion <order.json> <choice.json>
//     (LEDGER 5bb, 5dq: live 3D, film or made 3D, before payment)
//   node tools/visual-flow.mjs build <order.json> <record.json>
//     [--doc <website-build.json>]  (with --doc, run under `--import
//     tsx`: the build is also filed on the job, so approval and the
//     live check name its version)
//     (refused unpaid unless our own site, stand-in recorded)
//   node tools/visual-flow.mjs paid <order.json> [--order id]
//     (LEDGER 4lt: payment is by order; only the job's own order pays
//     its build)
//   node --import tsx tools/visual-flow.mjs hosting <order.json> <h.json>
//     [--ip a --cname c]   (with them, the provider is read and its
//     route shown; without, the guide is said to be needed)
//   node --import tsx tools/visual-flow.mjs adjust <order.json> <a.json>
//     ({"request": "..."} asks a round; {"round": n, "change": "..."}
//     hands it to the reviewer's seat; only its pass ends the round)
//   node --import tsx tools/visual-flow.mjs approve <order.json>
//     --version n   (the client's final approval, LEDGER 4lo)
//   node tools/visual-flow.mjs build-match <order.json> --version n
//     [--concept id] [--by owner --verdict match|differs]
//     (LEDGER 4qh: the built page against the approved picture; the
//     approve command is refused until it matches)
//   node tools/visual-flow.mjs bar-compare <order.json> --version n
//     [--by owner --verdict passes|weaker --note ..]
//     (LEDGER 5af: the site blind beside the sector's references)
//   node --import tsx tools/visual-flow.mjs live-check <order.json>
//     --domain d --points-at ip --pages-dir dir [--type A|CNAME]
//     [--version n]   (the same functions as the web app's job page)
//   node --import tsx tools/visual-flow.mjs launch <order.json>
//     (what still stops the website launch closing)
//   node --import tsx tools/visual-flow.mjs visual-floor <order.json>
//     <v.json> (LEDGER 4nt: files a verdict beside the whole list)
//   node --import tsx tools/visual-flow.mjs floor <order.json> <v.json>
//     (LEDGER 4mg: files a verdict of the floor gate, from
//     tools/floor-gate.mjs; a page's also goes on the job)
//   node tools/visual-flow.mjs send <order.json> <picture> --job <id>
//     --concept <id> [--to client] [--own-site yes]   (LEDGER 4kv: a
//     client gets only the watermarked preview until the order is paid
//     and approved; LEDGER 4mg: no picture is shown to the client or the
//     owner before its concept passed the floor gate)
import { NO_FILE } from './delivery-dispatch.mjs';

export const CLIENT_TALK = ['ask', 'answer', 'remind', 'read-questions',
  'readback', 'readback-confirm', 'brief-arabic', 'questions'];

/** Commands that need no references: they make and judge no picture. */
export const NO_REFERENCES = ['init', 'paid', 'next', 'reintake', 'make',
  'signoff', 'amend', 'material', 'screens', 'legal', 'spend',
  'stand-in', 'approve', 'cards', 'cards-preview', 'cards-expand',
  'screen-choice', 'copy-pages',
  'owner-answer', 'owner-pick', 'build-match', 'bar-compare', 'pick',
  'motion', 'new-concepts', 'hand-overs',
  ...CLIENT_TALK];

/** Commands whose first word after the order is a flag, not a file. */
const FLAGS_FIRST = ['new-concepts', 'init', 'paid', 'next', 'reintake',
  'council', 'cards',
  'cards-preview', 'cards-expand', 'amend', 'material', 'screens',
  'screen-choice', 'copy-pages',
  'legal', 'spend', 'build-match', 'bar-compare', 'stand-in',
  ...CLIENT_TALK];

/** The `--name value` pairs of a command; a bare flag is on. */
export function optionsOf(cmd, rec, rest) {
  const opts = {};
  const args = [...FLAGS_FIRST, ...NO_FILE].includes(cmd)
    ? [rec, ...rest] : rest;
  for (let i = 0; i < args.length;) {
    const flag = args[i]?.startsWith('--');
    const value = args[i + 1];
    // a flag with no value after it (--rehearse) is on
    const bare = flag && (value === undefined || value.startsWith('--'));
    if (flag) opts[args[i].slice(2)] = bare ? true : value;
    i += !flag || bare ? 1 : 2;
  }
  return opts;
}
