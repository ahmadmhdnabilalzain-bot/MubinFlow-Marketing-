// The instructions of an agent's own seat, for any tool that asks one.
// Kept apart from the picture review: a talk in the app needs a seat's
// words, and must not bring the picture tools into the app's bundle.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENERATED_QUESTION } from './ui-bans.mjs';
import './ts-load.mjs';
// the runner's sources are TypeScript: ts-load.mjs above lets plain
// node load them, with no loader the web app's bundle cannot take
const { readAgentFile } = await import(
  '../../packages/runner/src/definition.ts');
const { buildSystemPrompt } = await import(
  '../../packages/runner/src/prompt.ts');

const ROOT = path.resolve(fileURLToPath(import.meta.url), '../../..');

export const MADE_LOOK = "\n\n---\nWhen you judge a picture "
  + `or a page, ask: ${GENERATED_QUESTION}`;

/** The system text and the list of files in it: the seat's own agent
 * file, made by the runner's prompt builder, then the business read
 * (5dt: no pack page is read). */
export function buildSystem(role, { business, root = ROOT } = {}) {
  const own = `agents/${role}/agent.md`;
  if (!fs.existsSync(path.join(root, own))) {
    throw new Error(`no agent file for role ${role}`);
  }
  // the creative director judges pictures and pages: each one faces the
  // owner's question, whatever the task asks besides (LEDGER 4se D)
  const look = role === "creative-director" ? MADE_LOOK : "";
  let text = buildSystemPrompt(readAgentFile(root, role));
  if (!business) return { text: text + look, sent: [own] };
  if (!fs.existsSync(business)) {
    throw new Error(`business read not found: ${business}`);
  }
  text += `\n\n# Business read\n\n${fs.readFileSync(business, "utf8")}`;
  return { text: text + look,
    sent: [own, path.relative(root, path.resolve(business))] };
}
